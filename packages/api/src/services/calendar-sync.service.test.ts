import { randomBytes } from "node:crypto";

import { closeDb, createDb } from "@zaped/db";
import { OAuth2Client } from "google-auth-library";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

import {
  CALENDAR_SYNC,
  CalendarAccessRole,
  CalendarConnectionError,
  CalendarConnectionStatus,
  CalendarEventSyncOutcome,
  CalendarSyncMode,
  CalendarSyncOutcome,
  GoogleCalendarErrorReason,
} from "../constants/calendar";
import { GoogleCalendarClient, type GooglePage } from "../integrations/google/calendar.client";
import { GoogleCalendarError } from "../integrations/google/calendar.error";
import { GoogleOAuth } from "../integrations/google/oauth.client";
import { TokenCipher } from "../integrations/token.cipher";
import { Repository } from "../repositories/repository";
import { CalendarCredentialService } from "./calendar-credential.service";
import { CalendarSyncService } from "./calendar-sync.service";

const db = createDb({ DATABASE_URL: "postgres://localhost:1/never-connected" });
const repository = new Repository(db);
const credentials = new CalendarCredentialService(
  repository.calendarConnection,
  new GoogleOAuth({ clientId: "client-id", clientSecret: "client-secret", redirectUrl: "" }),
  new TokenCipher(randomBytes(32).toString("base64")),
);
const client = new OAuth2Client();
const google = new GoogleCalendarClient();
const service = new CalendarSyncService(
  repository.calendarConnection,
  repository.calendar,
  repository.calendarEvent,
  google,
  credentials,
);

const NOW = new Date("2026-11-20T00:00:00.000Z");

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
  userId: "user-1",
};

const calendarRow = (externalId: string, overrides: Partial<CalendarRow> = {}): CalendarRow => ({
  id: `row-${externalId}`,
  connectionId: connection.id,
  externalId,
  name: externalId,
  color: "#039be5",
  timeZone: null,
  accessRole: CalendarAccessRole.OWNER,
  isPrimary: false,
  isVisible: true,
  syncToken: null,
  syncedAt: null,
  createdAt: NOW,
  updatedAt: NOW,
  userId: connection.userId,
  ...overrides,
});

type CalendarRow = Awaited<ReturnType<typeof repository.calendar.upsertMany>>[number];

const googleCalendar = (id: string, accessRole = "owner") => ({ id, summary: id, accessRole });

const googleEvent = (id: string) => ({
  id,
  etag: '"1"',
  status: "confirmed",
  updated: "2026-11-19T10:00:00.000Z",
  summary: id,
  start: { dateTime: "2026-11-21T09:00:00Z" },
  end: { dateTime: "2026-11-21T10:00:00Z" },
});

const cancelled = (id: string) => ({ id, status: "cancelled" });

const page = (items: unknown[], nextSyncToken?: string): GooglePage => ({ items, nextSyncToken });

async function* pagesOf(...pages: Array<GooglePage | Error>): AsyncGenerator<GooglePage> {
  for (const item of pages) {
    if (item instanceof Error) throw item;
    yield item;
  }
}

const googleError = (reason: GoogleCalendarErrorReason, status: number) =>
  new GoogleCalendarError(reason, status, {});

const spies = () => ({
  find: vi.spyOn(repository.calendarConnection, "find").mockResolvedValue(connection),
  listForSync: vi
    .spyOn(repository.calendarConnection, "listForSync")
    .mockResolvedValue([{ id: connection.id }]),
  markSynced: vi.spyOn(repository.calendarConnection, "markSynced").mockResolvedValue(connection),
  markFailed: vi.spyOn(repository.calendarConnection, "markFailed").mockResolvedValue(connection),
  clientFor: vi.spyOn(credentials, "clientFor").mockResolvedValue(client),
  listCalendars: vi.spyOn(google, "listCalendars").mockResolvedValue([googleCalendar("work")]),
  upsertCalendars: vi
    .spyOn(repository.calendar, "upsertMany")
    .mockResolvedValue([calendarRow("work")]),
  deleteMissingCalendars: vi.spyOn(repository.calendar, "deleteMissing").mockResolvedValue([]),
  findCalendar: vi.spyOn(repository.calendar, "findForSync").mockResolvedValue(calendarRow("work")),
  saveSyncToken: vi.spyOn(repository.calendar, "saveSyncToken").mockResolvedValue(),
  clearSyncToken: vi.spyOn(repository.calendar, "clearSyncToken").mockResolvedValue(),
  listEventsBetween: vi
    .spyOn(google, "listEventsBetween")
    .mockImplementation(() => pagesOf(page([googleEvent("a")], "full-token"))),
  listEventsSince: vi
    .spyOn(google, "listEventsSince")
    .mockImplementation(() => pagesOf(page([googleEvent("b")], "next-token"))),
  upsertEvents: vi.spyOn(repository.calendarEvent, "upsertMany").mockResolvedValue(),
  deleteEvents: vi
    .spyOn(repository.calendarEvent, "deleteByExternalIds")
    .mockImplementation(async (_calendarId, externalIds) => externalIds.map((id) => ({ id }))),
  deleteMissingEvents: vi
    .spyOn(repository.calendarEvent, "deleteMissing")
    .mockResolvedValue([{ id: "stale" }]),
});

let mocks: ReturnType<typeof spies>;

const useCalendars = (...rows: CalendarRow[]) => {
  mocks.upsertCalendars.mockResolvedValue(rows);
  mocks.findCalendar.mockImplementation(async (_connectionId, id) =>
    rows.find((row) => row.id === id),
  );
};

beforeEach(() => {
  vi.restoreAllMocks();
  vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  mocks = spies();
});

afterAll(async () => {
  vi.useRealTimers();
  await closeDb(db);
});

const savedIds = () =>
  mocks.upsertEvents.mock.calls.flatMap(([, , events]) => events.map((event) => event.externalId));

describe("CalendarSyncService.syncCalendarList", () => {
  it("saves the calendar list and returns the calendars to sync", async () => {
    mocks.listCalendars.mockResolvedValue([
      googleCalendar("work"),
      googleCalendar("hidden"),
      googleCalendar("busy-only", "freeBusyReader"),
    ]);
    useCalendars(
      calendarRow("work"),
      calendarRow("hidden", { isVisible: false }),
      calendarRow("busy-only", { accessRole: CalendarAccessRole.FREE_BUSY }),
    );

    const result = await service.syncCalendarList(connection.id);

    expect(mocks.clientFor).toHaveBeenCalledWith(connection);
    expect(mocks.deleteMissingCalendars).toHaveBeenCalledWith(connection.id, [
      "work",
      "hidden",
      "busy-only",
    ]);
    expect(result).toEqual({
      outcome: CalendarSyncOutcome.SYNCED,
      calendarIds: ["row-work", "row-hidden"],
    });
    expect(mocks.listEventsBetween).not.toHaveBeenCalled();
    expect(mocks.markSynced).not.toHaveBeenCalled();
  });

  it("returns not found for a connection that no longer exists", async () => {
    mocks.find.mockResolvedValue(undefined);
    const result = await service.syncCalendarList("missing");
    expect(result).toEqual({ outcome: CalendarSyncOutcome.NOT_FOUND, calendarIds: [] });
    expect(mocks.clientFor).not.toHaveBeenCalled();
  });

  it.each([
    {
      name: "the refresh token is no longer valid",
      fail: () =>
        mocks.clientFor.mockRejectedValue(googleError(GoogleCalendarErrorReason.UNAUTHORIZED, 400)),
      reason: CalendarConnectionError.UNAUTHORIZED,
    },
    {
      name: "google rejects the token",
      fail: () =>
        mocks.listCalendars.mockRejectedValue(
          googleError(GoogleCalendarErrorReason.UNAUTHORIZED, 401),
        ),
      reason: CalendarConnectionError.UNAUTHORIZED,
    },
    {
      name: "google forbids the calendar list",
      fail: () =>
        mocks.listCalendars.mockRejectedValue(
          googleError(GoogleCalendarErrorReason.FORBIDDEN, 403),
        ),
      reason: CalendarConnectionError.FORBIDDEN,
    },
  ])("asks for a reconnect when $name", async ({ fail, reason }) => {
    fail();
    const result = await service.syncCalendarList(connection.id);
    expect(mocks.markFailed).toHaveBeenCalledWith(connection.id, reason);
    expect(result).toEqual({ outcome: CalendarSyncOutcome.NEEDS_RECONNECT, calendarIds: [] });
  });

  it("throws a temporary error so the step retries", async () => {
    const rateLimited = googleError(GoogleCalendarErrorReason.RATE_LIMITED, 429);
    mocks.listCalendars.mockRejectedValue(rateLimited);
    await expect(service.syncCalendarList(connection.id)).rejects.toBe(rateLimited);
    expect(mocks.markFailed).not.toHaveBeenCalled();
  });
});

describe("CalendarSyncService.syncCalendar", () => {
  const syncWork = (mode = CalendarSyncMode.INCREMENTAL) =>
    service.syncCalendar(connection.id, "row-work", mode);

  it("runs a full sync on the first run and saves the token last", async () => {
    const result = await syncWork();

    expect(mocks.findCalendar).toHaveBeenCalledWith(connection.id, "row-work");
    expect(mocks.clientFor).toHaveBeenCalledWith(connection);
    expect(mocks.listEventsBetween).toHaveBeenCalledWith(
      client,
      "work",
      new Date(NOW.getTime() - CALENDAR_SYNC.PAST_DAYS * CALENDAR_SYNC.DAY_MS),
      new Date(NOW.getTime() + CALENDAR_SYNC.FUTURE_DAYS * CALENDAR_SYNC.DAY_MS),
    );
    expect(savedIds()).toEqual(["a"]);
    expect(mocks.deleteMissingEvents).toHaveBeenCalledWith("row-work", ["a"]);
    expect(mocks.saveSyncToken).toHaveBeenCalledWith("row-work", "full-token", NOW);
    const [upsertOrder] = mocks.upsertEvents.mock.invocationCallOrder;
    const [tokenOrder] = mocks.saveSyncToken.mock.invocationCallOrder;
    expect(tokenOrder).toBeGreaterThan(upsertOrder ?? Infinity);
    expect(mocks.listCalendars).not.toHaveBeenCalled();
    expect(mocks.markSynced).not.toHaveBeenCalled();
    expect(result).toEqual({
      calendarId: "row-work",
      outcome: CalendarEventSyncOutcome.SYNCED,
      saved: 1,
      deleted: 1,
    });
  });

  it("saves every page and keeps the token from the last one", async () => {
    mocks.listEventsBetween.mockImplementation(() =>
      pagesOf(page([googleEvent("a"), googleEvent("b")]), page([googleEvent("c")], "last-token")),
    );
    await syncWork();
    expect(mocks.upsertEvents).toHaveBeenCalledTimes(2);
    expect(savedIds()).toEqual(["a", "b", "c"]);
    expect(mocks.deleteMissingEvents).toHaveBeenCalledWith("row-work", ["a", "b", "c"]);
    expect(mocks.saveSyncToken).toHaveBeenCalledWith("row-work", "last-token", NOW);
  });

  it("syncs only changes when the calendar has a token", async () => {
    useCalendars(calendarRow("work", { syncToken: "old-token" }));
    mocks.listEventsSince.mockImplementation(() =>
      pagesOf(page([googleEvent("b"), cancelled("gone")], "next-token")),
    );

    const result = await syncWork();

    expect(mocks.listEventsSince).toHaveBeenCalledWith(client, "work", "old-token");
    expect(mocks.listEventsBetween).not.toHaveBeenCalled();
    expect(savedIds()).toEqual(["b"]);
    expect(mocks.deleteEvents).toHaveBeenCalledWith("row-work", ["gone"]);
    expect(mocks.deleteMissingEvents).not.toHaveBeenCalled();
    expect(mocks.saveSyncToken).toHaveBeenCalledWith("row-work", "next-token", NOW);
    expect(result).toEqual({
      calendarId: "row-work",
      outcome: CalendarEventSyncOutcome.SYNCED,
      saved: 1,
      deleted: 1,
    });
  });

  it("ignores a saved token in full mode", async () => {
    useCalendars(calendarRow("work", { syncToken: "old-token" }));
    await syncWork(CalendarSyncMode.FULL);
    expect(mocks.listEventsSince).not.toHaveBeenCalled();
    expect(mocks.listEventsBetween).toHaveBeenCalledOnce();
  });

  it("clears an expired token and runs a full sync", async () => {
    useCalendars(calendarRow("work", { syncToken: "old-token" }));
    mocks.listEventsSince.mockImplementation(() =>
      pagesOf(googleError(GoogleCalendarErrorReason.SYNC_TOKEN_EXPIRED, 410)),
    );

    const result = await syncWork();

    expect(mocks.clearSyncToken).toHaveBeenCalledWith("row-work");
    expect(mocks.listEventsBetween).toHaveBeenCalledOnce();
    expect(mocks.saveSyncToken).toHaveBeenCalledWith("row-work", "full-token", NOW);
    expect(result.outcome).toBe(CalendarEventSyncOutcome.SYNCED);
  });

  it.each([
    { name: "can't find", error: googleError(GoogleCalendarErrorReason.NOT_FOUND, 404) },
    { name: "forbids", error: googleError(GoogleCalendarErrorReason.FORBIDDEN, 403) },
  ])("skips a calendar google $name", async ({ error }) => {
    mocks.listEventsBetween.mockImplementation(() => pagesOf(error));
    const result = await syncWork();
    expect(mocks.saveSyncToken).not.toHaveBeenCalled();
    expect(mocks.markFailed).not.toHaveBeenCalled();
    expect(result).toEqual({
      calendarId: "row-work",
      outcome: CalendarEventSyncOutcome.SKIPPED,
      saved: 0,
      deleted: 0,
    });
  });

  it("asks for a reconnect when google rejects the token mid-run", async () => {
    mocks.listEventsBetween.mockImplementation(() =>
      pagesOf(googleError(GoogleCalendarErrorReason.UNAUTHORIZED, 401)),
    );
    const result = await syncWork();
    expect(mocks.markFailed).toHaveBeenCalledWith(
      connection.id,
      CalendarConnectionError.UNAUTHORIZED,
    );
    expect(result).toEqual({
      calendarId: "row-work",
      outcome: CalendarEventSyncOutcome.NEEDS_RECONNECT,
      saved: 0,
      deleted: 0,
    });
  });

  it("throws a rate limit so the step retries, without marking the connection", async () => {
    const rateLimited = googleError(GoogleCalendarErrorReason.RATE_LIMITED, 429);
    mocks.listEventsBetween.mockImplementation(() => pagesOf(rateLimited));
    await expect(syncWork()).rejects.toBe(rateLimited);
    expect(mocks.markFailed).not.toHaveBeenCalled();
  });

  it("skips a calendar removed since the list step", async () => {
    mocks.findCalendar.mockResolvedValue(undefined);
    const result = await service.syncCalendar(connection.id, "gone", CalendarSyncMode.FULL);
    expect(result).toEqual({
      calendarId: "gone",
      outcome: CalendarEventSyncOutcome.SKIPPED,
      saved: 0,
      deleted: 0,
    });
    expect(mocks.clientFor).not.toHaveBeenCalled();
  });
});

describe("CalendarSyncService.finishSync", () => {
  it("marks the connection synced", async () => {
    await service.finishSync(connection.id);
    expect(mocks.markSynced).toHaveBeenCalledWith(connection.id, NOW);
  });
});

describe("CalendarSyncService.connectionsToSync", () => {
  it("syncs active connections incrementally", async () => {
    const ids = await service.connectionsToSync(CalendarSyncMode.INCREMENTAL);
    expect(mocks.listForSync).toHaveBeenCalledWith([CalendarConnectionStatus.ACTIVE]);
    expect(ids).toEqual([connection.id]);
  });

  it("retries failed connections in a full sync", async () => {
    await service.connectionsToSync(CalendarSyncMode.FULL);
    expect(mocks.listForSync).toHaveBeenCalledWith([
      CalendarConnectionStatus.ACTIVE,
      CalendarConnectionStatus.ERROR,
    ]);
  });
});
