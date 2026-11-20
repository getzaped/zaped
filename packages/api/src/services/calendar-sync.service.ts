import { APIError, type Auth } from "@zaped/auth";

import {
  CALENDAR_SYNC,
  CalendarAccessRole,
  CalendarConnectionError,
  CalendarSyncMode,
  CalendarSyncOutcome,
  GoogleCalendarErrorReason,
} from "../constants/calendar";
import type { GoogleCalendarClient, GooglePage } from "../integrations/google/calendar.client";
import { GoogleCalendarError } from "../integrations/google/calendar.error";
import { toCalendars, toEventChanges } from "../integrations/google/calendar.mapper";
import type { CalendarConnectionRepository } from "../repositories/calendar-connection.repository";
import type { CalendarEventRepository } from "../repositories/calendar-event.repository";
import type { CalendarRepository } from "../repositories/calendar.repository";

export type CalendarSyncResult = {
  outcome: CalendarSyncOutcome;
  calendars: number;
  savedEvents: number;
  deletedEvents: number;
};

type SyncConnection = {
  id: string;
  userId: string;
  accountId: string;
};

type SyncCalendar = {
  id: string;
  externalId: string;
  syncToken: string | null;
};

type EventCounts = {
  saved: number;
  deleted: number;
};

type SavedPages = {
  savedIds: string[];
  deleted: number;
  nextSyncToken: string | null;
};

const NO_EVENTS: EventCounts = { saved: 0, deleted: 0 };

const resultOf = (
  outcome: CalendarSyncOutcome,
  calendars = 0,
  events = NO_EVENTS,
): CalendarSyncResult => ({
  outcome,
  calendars,
  savedEvents: events.saved,
  deletedEvents: events.deleted,
});

const hasReason = (error: unknown, ...reasons: GoogleCalendarErrorReason[]) =>
  error instanceof GoogleCalendarError && reasons.includes(error.reason);

function reconnectReasonOf(error: unknown): CalendarConnectionError | null {
  if (error instanceof APIError) return CalendarConnectionError.TOKEN_UNAVAILABLE;
  if (hasReason(error, GoogleCalendarErrorReason.UNAUTHORIZED)) {
    return CalendarConnectionError.UNAUTHORIZED;
  }
  if (hasReason(error, GoogleCalendarErrorReason.FORBIDDEN)) {
    return CalendarConnectionError.FORBIDDEN;
  }
  return null;
}

function syncWindow(now: Date) {
  return {
    from: new Date(now.getTime() - CALENDAR_SYNC.PAST_DAYS * CALENDAR_SYNC.DAY_MS),
    to: new Date(now.getTime() + CALENDAR_SYNC.FUTURE_DAYS * CALENDAR_SYNC.DAY_MS),
  };
}

export class CalendarSyncService {
  constructor(
    private readonly connections: CalendarConnectionRepository,
    private readonly calendars: CalendarRepository,
    private readonly events: CalendarEventRepository,
    private readonly google: GoogleCalendarClient,
    private readonly auth: Auth,
  ) {}

  async syncConnection(connectionId: string, mode: CalendarSyncMode): Promise<CalendarSyncResult> {
    const connection = await this.connections.find(connectionId);
    if (!connection) return resultOf(CalendarSyncOutcome.NOT_FOUND);
    try {
      return await this.sync(connection, mode);
    } catch (error) {
      const reason = reconnectReasonOf(error);
      if (!reason) throw error;
      await this.connections.markFailed(connection.id, reason);
      return resultOf(CalendarSyncOutcome.NEEDS_RECONNECT);
    }
  }

  private async sync(connection: SyncConnection, mode: CalendarSyncMode) {
    const { accessToken } = await this.auth.api.getAccessToken({
      body: { accountId: connection.accountId, userId: connection.userId },
    });
    const calendars = await this.syncCalendars(connection, accessToken);
    const total = { saved: 0, deleted: 0 };
    for (const calendar of calendars) {
      const counts = await this.syncEventsOrSkip(connection.userId, calendar, accessToken, mode);
      total.saved += counts.saved;
      total.deleted += counts.deleted;
    }
    await this.connections.markSynced(connection.id, new Date());
    return resultOf(CalendarSyncOutcome.SYNCED, calendars.length, total);
  }

  private async syncCalendars(connection: SyncConnection, accessToken: string) {
    const found = toCalendars(await this.google.listCalendars(accessToken));
    const saved = await this.calendars.upsertMany(connection.userId, connection.id, found);
    await this.calendars.deleteMissing(
      connection.id,
      found.map((entry) => entry.externalId),
    );
    return saved.filter((entry) => entry.accessRole !== CalendarAccessRole.FREE_BUSY);
  }

  private async syncEventsOrSkip(
    userId: string,
    calendar: SyncCalendar,
    accessToken: string,
    mode: CalendarSyncMode,
  ): Promise<EventCounts> {
    try {
      return await this.syncEvents(userId, calendar, accessToken, mode);
    } catch (error) {
      if (
        hasReason(error, GoogleCalendarErrorReason.NOT_FOUND, GoogleCalendarErrorReason.FORBIDDEN)
      ) {
        return NO_EVENTS;
      }
      throw error;
    }
  }

  private async syncEvents(
    userId: string,
    calendar: SyncCalendar,
    accessToken: string,
    mode: CalendarSyncMode,
  ): Promise<EventCounts> {
    if (mode === CalendarSyncMode.INCREMENTAL && calendar.syncToken) {
      try {
        return await this.syncChanges(userId, calendar, accessToken, calendar.syncToken);
      } catch (error) {
        if (!hasReason(error, GoogleCalendarErrorReason.SYNC_TOKEN_EXPIRED)) throw error;
        await this.calendars.clearSyncToken(calendar.id);
      }
    }
    return this.syncAll(userId, calendar, accessToken);
  }

  private async syncChanges(
    userId: string,
    calendar: SyncCalendar,
    accessToken: string,
    syncToken: string,
  ): Promise<EventCounts> {
    const pages = this.google.listEventsSince(accessToken, calendar.externalId, syncToken);
    const result = await this.savePages(userId, calendar.id, pages);
    await this.saveSyncToken(calendar.id, result.nextSyncToken);
    return { saved: result.savedIds.length, deleted: result.deleted };
  }

  private async syncAll(
    userId: string,
    calendar: SyncCalendar,
    accessToken: string,
  ): Promise<EventCounts> {
    const { from, to } = syncWindow(new Date());
    const pages = this.google.listEventsBetween(accessToken, calendar.externalId, from, to);
    const result = await this.savePages(userId, calendar.id, pages);
    const missing = await this.events.deleteMissing(calendar.id, result.savedIds);
    await this.saveSyncToken(calendar.id, result.nextSyncToken);
    return { saved: result.savedIds.length, deleted: result.deleted + missing.length };
  }

  private async savePages(
    userId: string,
    calendarId: string,
    pages: AsyncIterable<GooglePage>,
  ): Promise<SavedPages> {
    const result: SavedPages = { savedIds: [], deleted: 0, nextSyncToken: null };
    for await (const page of pages) {
      const changes = toEventChanges(page.items);
      await this.events.upsertMany(userId, calendarId, changes.upserts);
      const deleted = await this.events.deleteByExternalIds(calendarId, changes.deletes);
      result.savedIds.push(...changes.upserts.map((event) => event.externalId));
      result.deleted += deleted.length;
      if (page.nextSyncToken) result.nextSyncToken = page.nextSyncToken;
    }
    return result;
  }

  private async saveSyncToken(calendarId: string, syncToken: string | null) {
    if (!syncToken) {
      await this.calendars.clearSyncToken(calendarId);
      return;
    }
    await this.calendars.saveSyncToken(calendarId, syncToken, new Date());
  }
}
