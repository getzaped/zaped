import { randomBytes } from "node:crypto";

import { ORPCError } from "@orpc/server";
import { closeDb, createDb } from "@zaped/db";
import { OAuth2Client } from "google-auth-library";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

import {
  CalendarAccessRole,
  CalendarConnectionError,
  CalendarResponseStatus,
  CalendarConnectionStatus,
  GoogleCalendarErrorReason,
} from "../constants/calendar";
import { GoogleCalendarClient } from "../integrations/google/calendar.client";
import { GoogleCalendarError } from "../integrations/google/calendar.error";
import { GoogleOAuth } from "../integrations/google/oauth.client";
import { TokenCipher } from "../integrations/token.cipher";
import { Repository } from "../repositories/repository";
import { CalendarCredentialService } from "./calendar-credential.service";
import { CalendarEventService } from "./calendar-event.service";

const db = createDb({ DATABASE_URL: "postgres://localhost:1/never-connected" });
const repository = new Repository(db);
const credentials = new CalendarCredentialService(
  repository.calendarConnection,
  new GoogleOAuth({ clientId: "client-id", clientSecret: "secret", redirectUrl: "" }),
  new TokenCipher(randomBytes(32).toString("base64")),
);
const google = new GoogleCalendarClient();
const service = new CalendarEventService(
  repository.calendarEvent,
  repository.calendar,
  repository.calendarConnection,
  google,
  credentials,
);
const client = new OAuth2Client();

const NOW = new Date("2026-11-20T00:00:00.000Z");
const USER_ID = "user-1";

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
  lastSyncedAt: null,
  createdAt: NOW,
  updatedAt: NOW,
  userId: USER_ID,
};

const target = {
  id: "calendar-1",
  externalId: "me@gmail.com",
  connectionId: connection.id,
  accessRole: CalendarAccessRole.OWNER,
};

const owned = {
  id: "event-row-1",
  externalId: "event-1",
  etag: '"etag-1"',
  calendarId: target.id,
  calendarExternalId: target.externalId,
  connectionId: connection.id,
  accessRole: CalendarAccessRole.OWNER,
  attendees: [],
};

const guest = (isSelf: boolean, isOrganizer: boolean) => ({
  email: isSelf ? "me@gmail.com" : "them@gmail.com",
  name: null,
  responseStatus: "ACCEPTED",
  isOrganizer,
  isSelf,
});

const googleEvent = (summary: string, etag = '"etag-2"') => ({
  id: "event-1",
  etag,
  status: "confirmed",
  updated: "2026-11-20T00:00:00.000Z",
  summary,
  start: { dateTime: "2026-11-21T09:00:00Z" },
  end: { dateTime: "2026-11-21T10:00:00Z" },
});

const times = {
  startsAt: new Date("2026-11-21T09:00:00.000Z"),
  endsAt: new Date("2026-11-21T10:00:00.000Z"),
};

const savedRow = (title: string) => ({
  id: owned.id,
  calendarId: target.id,
  externalId: "event-1",
  recurringEventId: null,
  etag: '"etag-2"',
  externalUpdatedAt: NOW,
  status: "CONFIRMED",
  title,
  description: null,
  location: null,
  conferenceUrl: null,
  htmlLink: null,
  isAllDay: false,
  startsAt: times.startsAt,
  endsAt: times.endsAt,
  startDate: null,
  endDate: null,
  timeZone: null,
  attendees: [],
  responseStatus: null,
  isBusy: true,
  createdAt: NOW,
  updatedAt: NOW,
  userId: USER_ID,
});

const googleError = (reason: GoogleCalendarErrorReason, status: number) =>
  new GoogleCalendarError(reason, status, {});

let savedTitle = "";

const spies = () => ({
  ownedTarget: vi.spyOn(repository.calendar, "findOwnedWriteTarget").mockResolvedValue(target),
  defaultTarget: vi.spyOn(repository.calendar, "findDefaultWriteTarget").mockResolvedValue(target),
  ownedEvent: vi.spyOn(repository.calendarEvent, "findOwnedForWrite").mockResolvedValue(owned),
  upsertOne: vi
    .spyOn(repository.calendarEvent, "upsertOne")
    .mockImplementation(async (_userId, _calendarId, event) => {
      savedTitle = event.title;
      return savedRow(event.title);
    }),
  forPlanner: vi.spyOn(repository.calendarEvent, "findForPlanner").mockImplementation(async () => ({
    ...savedRow(savedTitle),
    calendarColor: "#039be5",
    calendarName: "Work",
    calendarAccessRole: CalendarAccessRole.OWNER,
  })),
  deleteLocal: vi
    .spyOn(repository.calendarEvent, "deleteByExternalIds")
    .mockResolvedValue([{ id: owned.id }]),
  find: vi.spyOn(repository.calendarConnection, "find").mockResolvedValue(connection),
  markFailed: vi.spyOn(repository.calendarConnection, "markFailed").mockResolvedValue(connection),
  clientFor: vi.spyOn(credentials, "clientFor").mockResolvedValue(client),
  insert: vi.spyOn(google, "insertEvent").mockResolvedValue(googleEvent("Review")),
  patch: vi.spyOn(google, "patchEvent").mockResolvedValue(googleEvent("Renamed")),
  remove: vi.spyOn(google, "deleteEvent").mockResolvedValue(),
  get: vi.spyOn(google, "getEvent").mockResolvedValue(googleEvent("Changed in Google", '"etag-9"')),
});

let mocks: ReturnType<typeof spies>;

beforeEach(() => {
  vi.restoreAllMocks();
  mocks = spies();
});

afterAll(async () => {
  await closeDb(db);
});

const codeOf = async (promise: Promise<unknown>) => {
  const error = await promise.then(
    () => null,
    (failure: unknown) => failure,
  );
  return error instanceof ORPCError ? error.code : error;
};

describe("CalendarEventService.create", () => {
  it("writes to the default calendar and saves google's copy", async () => {
    const row = await service.create(USER_ID, { title: "Review", times });
    expect(mocks.defaultTarget).toHaveBeenCalledWith(USER_ID);
    expect(mocks.insert).toHaveBeenCalledWith(client, target.externalId, {
      summary: "Review",
      description: undefined,
      location: undefined,
      start: { dateTime: times.startsAt.toISOString(), timeZone: null, date: null },
      end: { dateTime: times.endsAt.toISOString(), timeZone: null, date: null },
    });
    expect(mocks.upsertOne).toHaveBeenCalledWith(
      USER_ID,
      target.id,
      expect.objectContaining({ externalId: "event-1", title: "Review" }),
    );
    expect(mocks.forPlanner).toHaveBeenCalledWith(USER_ID, owned.id);
    expect(row).toMatchObject({
      title: "Review",
      calendarName: "Work",
      isEditable: true,
      canRespond: false,
    });
  });

  it("writes to a calendar the user picked", async () => {
    await service.create(USER_ID, { calendarId: "calendar-2", title: "Review", times });
    expect(mocks.ownedTarget).toHaveBeenCalledWith(USER_ID, "calendar-2");
    expect(mocks.defaultTarget).not.toHaveBeenCalled();
  });

  it("rejects a calendar the user doesn't have", async () => {
    mocks.defaultTarget.mockResolvedValue(undefined);
    expect(await codeOf(service.create(USER_ID, { title: "Review", times }))).toBe("NOT_FOUND");
    expect(mocks.insert).not.toHaveBeenCalled();
  });

  it("rejects a read-only calendar before calling google", async () => {
    mocks.ownedTarget.mockResolvedValue({ ...target, accessRole: CalendarAccessRole.READER });
    const created = service.create(USER_ID, { calendarId: target.id, title: "Review", times });
    expect(await codeOf(created)).toBe("FORBIDDEN");
    expect(mocks.clientFor).not.toHaveBeenCalled();
  });
});

describe("CalendarEventService.update", () => {
  it("patches the version it last saw and saves google's copy", async () => {
    const row = await service.update(USER_ID, { id: owned.id, title: "Renamed" });
    expect(mocks.patch).toHaveBeenCalledWith(
      client,
      owned.calendarExternalId,
      owned.externalId,
      owned.etag,
      { summary: "Renamed", description: undefined, location: undefined },
    );
    expect(row.title).toBe("Renamed");
  });

  it("rejects an event the user doesn't own", async () => {
    mocks.ownedEvent.mockResolvedValue(undefined);
    expect(await codeOf(service.update(USER_ID, { id: owned.id, title: "x" }))).toBe("NOT_FOUND");
    expect(mocks.patch).not.toHaveBeenCalled();
  });

  it("saves google's version and reports a conflict when the event changed", async () => {
    mocks.patch.mockRejectedValue(googleError(GoogleCalendarErrorReason.CONFLICT, 412));
    expect(await codeOf(service.update(USER_ID, { id: owned.id, title: "Mine" }))).toBe("CONFLICT");
    expect(mocks.get).toHaveBeenCalledWith(client, owned.calendarExternalId, owned.externalId);
    expect(mocks.upsertOne).toHaveBeenCalledWith(
      USER_ID,
      owned.calendarId,
      expect.objectContaining({ title: "Changed in Google", etag: '"etag-9"' }),
    );
  });

  it("removes the local copy when the conflicting event was deleted in google", async () => {
    mocks.patch.mockRejectedValue(googleError(GoogleCalendarErrorReason.CONFLICT, 412));
    mocks.get.mockRejectedValue(googleError(GoogleCalendarErrorReason.NOT_FOUND, 404));
    expect(await codeOf(service.update(USER_ID, { id: owned.id, title: "Mine" }))).toBe("CONFLICT");
    expect(mocks.deleteLocal).toHaveBeenCalledWith(owned.calendarId, [owned.externalId]);
  });

  it.each([
    {
      name: "google rejects the token",
      fail: () =>
        mocks.patch.mockRejectedValue(googleError(GoogleCalendarErrorReason.UNAUTHORIZED, 401)),
    },
    {
      name: "the refresh token is dead",
      fail: () =>
        mocks.clientFor.mockRejectedValue(googleError(GoogleCalendarErrorReason.UNAUTHORIZED, 400)),
    },
  ])("asks for a reconnect when $name", async ({ fail }) => {
    fail();
    expect(await codeOf(service.update(USER_ID, { id: owned.id, title: "x" }))).toBe(
      "PRECONDITION_FAILED",
    );
    expect(mocks.markFailed).toHaveBeenCalledWith(
      connection.id,
      CalendarConnectionError.UNAUTHORIZED,
    );
  });

  it.each([
    { reason: GoogleCalendarErrorReason.FORBIDDEN, status: 403, code: "FORBIDDEN" },
    { reason: GoogleCalendarErrorReason.RATE_LIMITED, status: 429, code: "TOO_MANY_REQUESTS" },
  ])("returns $code when google says $reason", async ({ reason, status, code }) => {
    mocks.patch.mockRejectedValue(googleError(reason, status));
    expect(await codeOf(service.update(USER_ID, { id: owned.id, title: "x" }))).toBe(code);
    expect(mocks.markFailed).not.toHaveBeenCalled();
    expect(mocks.upsertOne).not.toHaveBeenCalled();
  });
});

describe("CalendarEventService.delete", () => {
  it("deletes the version it last saw, then the local copy", async () => {
    await expect(service.delete(USER_ID, { id: owned.id })).resolves.toEqual({ id: owned.id });
    expect(mocks.remove).toHaveBeenCalledWith(
      client,
      owned.calendarExternalId,
      owned.externalId,
      owned.etag,
    );
    expect(mocks.deleteLocal).toHaveBeenCalledWith(owned.calendarId, [owned.externalId]);
  });

  it.each([
    { reason: GoogleCalendarErrorReason.NOT_FOUND, status: 404 },
    { reason: GoogleCalendarErrorReason.GONE, status: 410 },
  ])("treats an event google already removed ($status) as deleted", async ({ reason, status }) => {
    mocks.remove.mockRejectedValue(googleError(reason, status));
    await expect(service.delete(USER_ID, { id: owned.id })).resolves.toEqual({ id: owned.id });
    expect(mocks.deleteLocal).toHaveBeenCalledWith(owned.calendarId, [owned.externalId]);
  });

  it("keeps google's newer version and reports a conflict", async () => {
    mocks.remove.mockRejectedValue(googleError(GoogleCalendarErrorReason.CONFLICT, 412));
    expect(await codeOf(service.delete(USER_ID, { id: owned.id }))).toBe("CONFLICT");
    expect(mocks.upsertOne).toHaveBeenCalledWith(
      USER_ID,
      owned.calendarId,
      expect.objectContaining({ title: "Changed in Google" }),
    );
    expect(mocks.deleteLocal).not.toHaveBeenCalled();
  });

  it("rejects a read-only calendar's event", async () => {
    mocks.ownedEvent.mockResolvedValue({ ...owned, accessRole: CalendarAccessRole.READER });
    expect(await codeOf(service.delete(USER_ID, { id: owned.id }))).toBe("FORBIDDEN");
    expect(mocks.remove).not.toHaveBeenCalled();
  });
});

describe("CalendarEventService organiser rule", () => {
  it("lets the organiser change an event with guests", async () => {
    mocks.ownedEvent.mockResolvedValue({
      ...owned,
      attendees: [guest(true, true), guest(false, false)],
    });
    await service.update(USER_ID, { id: owned.id, title: "Renamed" });
    expect(mocks.patch).toHaveBeenCalled();
  });

  it("stops a guest from changing someone else's event before calling google", async () => {
    mocks.ownedEvent.mockResolvedValue({
      ...owned,
      attendees: [guest(true, false), guest(false, true)],
    });
    expect(await codeOf(service.update(USER_ID, { id: owned.id, title: "x" }))).toBe("FORBIDDEN");
    expect(await codeOf(service.delete(USER_ID, { id: owned.id }))).toBe("FORBIDDEN");
    expect(mocks.clientFor).not.toHaveBeenCalled();
  });
});

describe("CalendarEventService.respond", () => {
  const invited = { ...owned, attendees: [guest(true, false), guest(false, true)] };
  const freshFromGoogle = {
    ...googleEvent("Changed in Google", '"etag-5"'),
    attendees: [
      { email: "me@gmail.com", self: true, responseStatus: "needsAction", comment: "maybe late" },
      { email: "them@gmail.com", organizer: true, responseStatus: "accepted", optional: true },
    ],
  };

  it("changes only the user's reply on google's latest guest list", async () => {
    mocks.ownedEvent.mockResolvedValue(invited);
    mocks.get.mockResolvedValue(freshFromGoogle);
    await service.respond(USER_ID, { id: owned.id, response: CalendarResponseStatus.ACCEPTED });
    expect(mocks.patch).toHaveBeenCalledWith(
      client,
      owned.calendarExternalId,
      owned.externalId,
      '"etag-5"',
      {
        attendees: [
          { email: "me@gmail.com", self: true, responseStatus: "accepted", comment: "maybe late" },
          { email: "them@gmail.com", organizer: true, responseStatus: "accepted", optional: true },
        ],
      },
    );
    expect(mocks.upsertOne).toHaveBeenCalled();
  });

  it.each([
    { name: "the organiser", attendees: [guest(true, true), guest(false, false)] },
    { name: "an event without guests", attendees: [] },
  ])("rejects $name before calling google", async ({ attendees }) => {
    mocks.ownedEvent.mockResolvedValue({ ...owned, attendees });
    const reply = service.respond(USER_ID, {
      id: owned.id,
      response: CalendarResponseStatus.DECLINED,
    });
    expect(await codeOf(reply)).toBe("FORBIDDEN");
    expect(mocks.clientFor).not.toHaveBeenCalled();
  });

  it("rejects a reply on a read-only calendar", async () => {
    mocks.ownedEvent.mockResolvedValue({ ...invited, accessRole: CalendarAccessRole.READER });
    const reply = service.respond(USER_ID, {
      id: owned.id,
      response: CalendarResponseStatus.TENTATIVE,
    });
    expect(await codeOf(reply)).toBe("FORBIDDEN");
  });

  it("saves google's version and reports a conflict", async () => {
    mocks.ownedEvent.mockResolvedValue(invited);
    mocks.get.mockResolvedValue(freshFromGoogle);
    mocks.patch.mockRejectedValue(googleError(GoogleCalendarErrorReason.CONFLICT, 412));
    const reply = service.respond(USER_ID, {
      id: owned.id,
      response: CalendarResponseStatus.ACCEPTED,
    });
    expect(await codeOf(reply)).toBe("CONFLICT");
    expect(mocks.upsertOne).toHaveBeenCalledWith(
      USER_ID,
      owned.calendarId,
      expect.objectContaining({ title: "Changed in Google" }),
    );
  });
});
