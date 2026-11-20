import { APIError, createAuth } from "@zaped/auth";
import { createDb } from "@zaped/db";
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
import { Repository } from "../repositories/repository";
import { CalendarSyncService } from "./calendar-sync.service";

const db = createDb({ DATABASE_URL: "postgres://localhost:1/never-connected" });
const repository = new Repository(db);
const auth = createAuth(
  {
    NODE_ENV: "test",
    BETTER_AUTH_URL: "http://localhost:3000",
    BETTER_AUTH_SECRET: "test-secret-that-is-at-least-32-characters",
    CORS_ORIGIN: "http://localhost:3001",
    GOOGLE_CLIENT_ID: "client-id",
    GOOGLE_CLIENT_SECRET: "client-secret",
  },
  db,
);
const google = new GoogleCalendarClient();
const service = new CalendarSyncService(
  repository.calendarConnection,
  repository.calendar,
  repository.calendarEvent,
  google,
  auth,
);

const NOW = new Date("2026-11-20T00:00:00.000Z");

const connection = {
  id: "connection-1",
  accountId: "account-1",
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
  markSynced: vi.spyOn(repository.calendarConnection, "markSynced").mockResolvedValue(connection),
  markFailed: vi.spyOn(repository.calendarConnection, "markFailed").mockResolvedValue(connection),
  getAccessToken: vi.spyOn(auth.api, "getAccessToken").mockResolvedValue({
    accessToken: "access-token",
    accessTokenExpiresAt: undefined,
    scopes: [],
    idToken: undefined,
  }),
  listCalendars: vi.spyOn(google, "listCalendars").mockResolvedValue([googleCalendar("work")]),
  upsertCalendars: vi
    .spyOn(repository.calendar, "upsertMany")
    .mockResolvedValue([calendarRow("work")]),
  deleteMissingCalendars: vi.spyOn(repository.calendar, "deleteMissing").mockResolvedValue([]),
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

beforeEach(() => {
  vi.restoreAllMocks();
  vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  mocks = spies();
});

afterAll(async () => {
  vi.useRealTimers();
  await db.$client.end();
});

const savedIds = () =>
  mocks.upsertEvents.mock.calls.flatMap(([, , events]) => events.map((event) => event.externalId));

describe("CalendarSyncService.syncConnection", () => {
  it("runs a full sync on the first run and saves the token last", async () => {
    const result = await service.syncConnection(connection.id, CalendarSyncMode.INCREMENTAL);

    expect(mocks.getAccessToken).toHaveBeenCalledWith({
      body: { accountId: connection.accountId, userId: connection.userId },
    });
    expect(mocks.listEventsBetween).toHaveBeenCalledWith(
      "access-token",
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
    expect(mocks.markSynced).toHaveBeenCalledWith(connection.id, NOW);
    expect(result).toEqual({
      outcome: CalendarSyncOutcome.SYNCED,
      calendars: [
        { calendarId: "row-work", outcome: CalendarEventSyncOutcome.SYNCED, saved: 1, deleted: 1 },
      ],
    });
  });

  it("saves every page and keeps the token from the last one", async () => {
    mocks.listEventsBetween.mockImplementation(() =>
      pagesOf(page([googleEvent("a"), googleEvent("b")]), page([googleEvent("c")], "last-token")),
    );
    await service.syncConnection(connection.id, CalendarSyncMode.INCREMENTAL);
    expect(mocks.upsertEvents).toHaveBeenCalledTimes(2);
    expect(savedIds()).toEqual(["a", "b", "c"]);
    expect(mocks.deleteMissingEvents).toHaveBeenCalledWith("row-work", ["a", "b", "c"]);
    expect(mocks.saveSyncToken).toHaveBeenCalledWith("row-work", "last-token", NOW);
  });

  it("syncs only changes when the calendar has a token", async () => {
    mocks.upsertCalendars.mockResolvedValue([calendarRow("work", { syncToken: "old-token" })]);
    mocks.listEventsSince.mockImplementation(() =>
      pagesOf(page([googleEvent("b"), cancelled("gone")], "next-token")),
    );

    const result = await service.syncConnection(connection.id, CalendarSyncMode.INCREMENTAL);

    expect(mocks.listEventsSince).toHaveBeenCalledWith("access-token", "work", "old-token");
    expect(mocks.listEventsBetween).not.toHaveBeenCalled();
    expect(savedIds()).toEqual(["b"]);
    expect(mocks.deleteEvents).toHaveBeenCalledWith("row-work", ["gone"]);
    expect(mocks.deleteMissingEvents).not.toHaveBeenCalled();
    expect(mocks.saveSyncToken).toHaveBeenCalledWith("row-work", "next-token", NOW);
    expect(result.calendars).toEqual([
      { calendarId: "row-work", outcome: CalendarEventSyncOutcome.SYNCED, saved: 1, deleted: 1 },
    ]);
  });

  it("ignores a saved token in full mode", async () => {
    mocks.upsertCalendars.mockResolvedValue([calendarRow("work", { syncToken: "old-token" })]);
    await service.syncConnection(connection.id, CalendarSyncMode.FULL);
    expect(mocks.listEventsSince).not.toHaveBeenCalled();
    expect(mocks.listEventsBetween).toHaveBeenCalledOnce();
  });

  it("clears an expired token and runs a full sync", async () => {
    mocks.upsertCalendars.mockResolvedValue([calendarRow("work", { syncToken: "old-token" })]);
    mocks.listEventsSince.mockImplementation(() =>
      pagesOf(googleError(GoogleCalendarErrorReason.SYNC_TOKEN_EXPIRED, 410)),
    );

    const result = await service.syncConnection(connection.id, CalendarSyncMode.INCREMENTAL);

    expect(mocks.clearSyncToken).toHaveBeenCalledWith("row-work");
    expect(mocks.listEventsBetween).toHaveBeenCalledOnce();
    expect(mocks.saveSyncToken).toHaveBeenCalledWith("row-work", "full-token", NOW);
    expect(result.outcome).toBe(CalendarSyncOutcome.SYNCED);
  });

  it("deletes removed calendars, skips free/busy ones and still syncs hidden ones", async () => {
    mocks.listCalendars.mockResolvedValue([
      googleCalendar("work"),
      googleCalendar("hidden"),
      googleCalendar("busy-only", "freeBusyReader"),
    ]);
    mocks.upsertCalendars.mockResolvedValue([
      calendarRow("work"),
      calendarRow("hidden", { isVisible: false }),
      calendarRow("busy-only", { accessRole: CalendarAccessRole.FREE_BUSY }),
    ]);

    const result = await service.syncConnection(connection.id, CalendarSyncMode.INCREMENTAL);

    expect(mocks.deleteMissingCalendars).toHaveBeenCalledWith(connection.id, [
      "work",
      "hidden",
      "busy-only",
    ]);
    expect(mocks.listEventsBetween.mock.calls.map(([, calendarId]) => calendarId)).toEqual([
      "work",
      "hidden",
    ]);
    expect(result.calendars.map((entry) => entry.calendarId)).toEqual(["row-work", "row-hidden"]);
  });

  it.each([
    {
      name: "the token can't be refreshed",
      fail: () =>
        mocks.getAccessToken.mockRejectedValue(
          new APIError("BAD_REQUEST", { message: "Failed to get a valid access token" }),
        ),
      reason: CalendarConnectionError.TOKEN_UNAVAILABLE,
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
    const result = await service.syncConnection(connection.id, CalendarSyncMode.INCREMENTAL);
    expect(mocks.markFailed).toHaveBeenCalledWith(connection.id, reason);
    expect(mocks.markSynced).not.toHaveBeenCalled();
    expect(result).toEqual({
      outcome: CalendarSyncOutcome.NEEDS_RECONNECT,
      calendars: [],
    });
  });

  it("throws a rate limit so the job retries, without marking the connection", async () => {
    const rateLimited = googleError(GoogleCalendarErrorReason.RATE_LIMITED, 429);
    mocks.listEventsBetween.mockImplementation(() => pagesOf(rateLimited));
    await expect(service.syncConnection(connection.id, CalendarSyncMode.INCREMENTAL)).rejects.toBe(
      rateLimited,
    );
    expect(mocks.markFailed).not.toHaveBeenCalled();
    expect(mocks.markSynced).not.toHaveBeenCalled();
  });

  it("reports a calendar google can't find as skipped and syncs the rest", async () => {
    mocks.upsertCalendars.mockResolvedValue([calendarRow("deleted"), calendarRow("work")]);
    mocks.listEventsBetween.mockImplementation((_token, calendarId) =>
      calendarId === "deleted"
        ? pagesOf(googleError(GoogleCalendarErrorReason.NOT_FOUND, 404))
        : pagesOf(page([googleEvent("a")], "full-token")),
    );

    const result = await service.syncConnection(connection.id, CalendarSyncMode.INCREMENTAL);

    expect(savedIds()).toEqual(["a"]);
    expect(mocks.saveSyncToken).toHaveBeenCalledOnce();
    expect(result).toEqual({
      outcome: CalendarSyncOutcome.SYNCED,
      calendars: [
        {
          calendarId: "row-deleted",
          outcome: CalendarEventSyncOutcome.SKIPPED,
          saved: 0,
          deleted: 0,
        },
        { calendarId: "row-work", outcome: CalendarEventSyncOutcome.SYNCED, saved: 1, deleted: 1 },
      ],
    });
  });

  it("returns not found for a connection that no longer exists", async () => {
    mocks.find.mockResolvedValue(undefined);
    const result = await service.syncConnection("missing", CalendarSyncMode.INCREMENTAL);
    expect(result.outcome).toBe(CalendarSyncOutcome.NOT_FOUND);
    expect(mocks.getAccessToken).not.toHaveBeenCalled();
  });
});
