import { randomBytes } from "node:crypto";

import { closeDb, createDb } from "@zaped/db";
import { JOBS, JobClient } from "@zaped/jobs";
import { OAuth2Client } from "google-auth-library";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

import {
  CALENDAR_CHANNELS,
  CalendarAccessRole,
  CalendarConnectionStatus,
  CalendarNotificationOutcome,
  CalendarSyncMode,
  GoogleCalendarErrorReason,
} from "../constants/calendar";
import { GoogleCalendarClient } from "../integrations/google/calendar.client";
import { GoogleCalendarError } from "../integrations/google/calendar.error";
import { GoogleOAuth } from "../integrations/google/oauth.client";
import { TokenCipher } from "../integrations/token.cipher";
import { Repository } from "../repositories/repository";
import { CalendarChannelService } from "./calendar-channel.service";
import { CalendarCredentialService } from "./calendar-credential.service";

const WEBHOOK = "https://zaped.example/api/v1/integrations/google/notifications";
const NOW = new Date("2026-11-20T00:00:00.000Z");
const DAY_MS = 86_400_000;

const db = createDb({ DATABASE_URL: "postgres://localhost:1/never-connected" });
const repository = new Repository(db);
const credentials = new CalendarCredentialService(
  repository.calendarConnection,
  new GoogleOAuth({ clientId: "client-id", clientSecret: "secret", redirectUrl: "" }),
  new TokenCipher(randomBytes(32).toString("base64")),
);
const google = new GoogleCalendarClient();
const jobs = new JobClient({ systemDatabaseUrl: "postgres://localhost:1/never-connected" });
const build = (webhookUrl: string | null) =>
  new CalendarChannelService(
    repository.calendarChannel,
    repository.calendar,
    repository.calendarConnection,
    google,
    credentials,
    jobs,
    webhookUrl,
  );
const service = build(WEBHOOK);
const client = new OAuth2Client();

const connection = {
  id: "connection-1",
  googleAccountId: "google-1",
  email: "me@gmail.com",
  scope: "openid email",
  refreshToken: "sealed-refresh",
  accessToken: "sealed-access",
  accessTokenExpiresAt: NOW,
  status: CalendarConnectionStatus.ACTIVE,
  lastError: null,
  lastSyncedAt: NOW,
  createdAt: NOW,
  updatedAt: NOW,
  userId: "user-1",
};

const calendarRow = (id: string, accessRole = CalendarAccessRole.OWNER) => ({
  id,
  connectionId: connection.id,
  externalId: `${id}@group.calendar.google.com`,
  name: id,
  color: "#039be5",
  timeZone: null,
  accessRole,
  isPrimary: false,
  isVisible: true,
  syncToken: null,
  syncedAt: null,
  createdAt: NOW,
  updatedAt: NOW,
  userId: connection.userId,
});

const channel = (calendarId: string, expiresInMs: number) => ({
  id: `${calendarId}-channel`,
  calendarId,
  resourceId: `${calendarId}-resource`,
  expiresAt: new Date(NOW.getTime() + expiresInMs),
});

const CHANNEL_ID = "8b0a2f4e-1c0d-4f6a-9a3e-2b7c5d1e9f00";

const spies = () => ({
  find: vi.spyOn(repository.calendarConnection, "find").mockResolvedValue(connection),
  calendars: vi
    .spyOn(repository.calendar, "listByConnection")
    .mockResolvedValue([
      calendarRow("work"),
      calendarRow("fresh"),
      calendarRow("expiring"),
      calendarRow("holidays", CalendarAccessRole.READER),
    ]),
  open: vi
    .spyOn(repository.calendarChannel, "listForConnection")
    .mockResolvedValue([channel("fresh", 6 * DAY_MS), channel("expiring", DAY_MS)]),
  replace: vi.spyOn(repository.calendarChannel, "replace").mockResolvedValue(),
  deleteAll: vi.spyOn(repository.calendarChannel, "deleteForConnection").mockResolvedValue(),
  findChannel: vi
    .spyOn(repository.calendarChannel, "findForNotification")
    .mockResolvedValue({ id: CHANNEL_ID, token: "secret-token", connectionId: connection.id }),
  clientFor: vi.spyOn(credentials, "clientFor").mockResolvedValue(client),
  watch: vi.spyOn(google, "watchEvents").mockResolvedValue({
    resourceId: "new-resource",
    expiresAt: new Date(NOW.getTime() + 7 * DAY_MS),
  }),
  stop: vi.spyOn(google, "stopChannel").mockResolvedValue(),
  enqueue: vi.spyOn(jobs, "enqueue").mockResolvedValue({
    workflowID: "workflow-1",
    getStatus: async () => null,
    getResult: async (): Promise<unknown> => null,
  }),
});

let mocks: ReturnType<typeof spies>;

beforeEach(() => {
  vi.restoreAllMocks();
  vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  mocks = spies();
});

afterAll(async () => {
  vi.useRealTimers();
  await closeDb(db);
});

describe("CalendarChannelService.ensureChannels", () => {
  it("opens missing channels and renews expiring ones on writable calendars", async () => {
    await expect(service.ensureChannels(connection.id)).resolves.toEqual({ opened: 2 });
    const watched = mocks.watch.mock.calls.map(([, calendarId]) => calendarId);
    expect(watched).toEqual([
      "work@group.calendar.google.com",
      "expiring@group.calendar.google.com",
    ]);
    const [, , request] = mocks.watch.mock.calls[0] ?? [];
    expect(request?.address).toBe(WEBHOOK);
    expect(request?.token.length).toBeGreaterThanOrEqual(CALENDAR_CHANNELS.TOKEN_BYTES);
    expect(mocks.replace).toHaveBeenCalledTimes(2);
    expect(mocks.stop).toHaveBeenCalledWith(client, "expiring-channel", "expiring-resource");
  });

  it("does nothing without a webhook url", async () => {
    await expect(build(null).ensureChannels(connection.id)).resolves.toEqual({ opened: 0 });
    expect(mocks.find).not.toHaveBeenCalled();
    expect(mocks.watch).not.toHaveBeenCalled();
  });

  it("skips google calls when every channel is fresh", async () => {
    mocks.calendars.mockResolvedValue([calendarRow("fresh")]);
    await expect(service.ensureChannels(connection.id)).resolves.toEqual({ opened: 0 });
    expect(mocks.clientFor).not.toHaveBeenCalled();
  });

  it("skips a calendar google won't watch and keeps going", async () => {
    mocks.watch.mockRejectedValueOnce(
      new GoogleCalendarError(GoogleCalendarErrorReason.UNKNOWN, 400, {}),
    );
    await expect(service.ensureChannels(connection.id)).resolves.toEqual({ opened: 1 });
  });

  it("throws errors worth retrying", async () => {
    const rateLimited = new GoogleCalendarError(GoogleCalendarErrorReason.RATE_LIMITED, 429, {});
    mocks.watch.mockRejectedValueOnce(rateLimited);
    await expect(service.ensureChannels(connection.id)).rejects.toBe(rateLimited);
  });
});

describe("CalendarChannelService.handleNotification", () => {
  const notification = { channelId: CHANNEL_ID, token: "secret-token", state: "exists" };

  it("queues a sync of the channel's connection", async () => {
    await expect(service.handleNotification(notification)).resolves.toBe(
      CalendarNotificationOutcome.QUEUED,
    );
    expect(mocks.enqueue).toHaveBeenCalledWith(
      {
        workflow: JOBS.WORKFLOWS.CALENDAR_SYNC_CONNECTION,
        queue: JOBS.QUEUES.CALENDAR_SYNC.NAME,
        key: connection.id,
      },
      connection.id,
      CalendarSyncMode.INCREMENTAL,
    );
  });

  it.each([
    {
      name: "the first sync ping",
      input: { ...notification, state: CALENDAR_CHANNELS.SYNC_STATE },
    },
    { name: "a channel id that isn't an id", input: { ...notification, channelId: "nope" } },
    { name: "a wrong token", input: { ...notification, token: "guess" } },
    { name: "a missing token", input: { channelId: CHANNEL_ID, state: "exists" } },
  ])("ignores $name", async ({ input }) => {
    await expect(service.handleNotification(input)).resolves.toBe(
      CalendarNotificationOutcome.IGNORED,
    );
    expect(mocks.enqueue).not.toHaveBeenCalled();
  });

  it("ignores an unknown channel", async () => {
    mocks.findChannel.mockResolvedValue(undefined);
    await expect(service.handleNotification(notification)).resolves.toBe(
      CalendarNotificationOutcome.IGNORED,
    );
  });
});

describe("CalendarChannelService.stopForConnection", () => {
  it("stops every channel with google, then forgets them", async () => {
    await service.stopForConnection(connection);
    expect(mocks.stop).toHaveBeenCalledTimes(2);
    expect(mocks.deleteAll).toHaveBeenCalledWith(connection.id);
  });

  it("still forgets the channels when google can't be reached", async () => {
    mocks.clientFor.mockRejectedValue(
      new GoogleCalendarError(GoogleCalendarErrorReason.UNAUTHORIZED, 400, {}),
    );
    await service.stopForConnection(connection);
    expect(mocks.stop).not.toHaveBeenCalled();
    expect(mocks.deleteAll).toHaveBeenCalledWith(connection.id);
  });
});
