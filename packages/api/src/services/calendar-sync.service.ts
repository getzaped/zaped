import type { OAuth2Client } from "google-auth-library";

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
import type { GoogleCalendarClient, GooglePage } from "../integrations/google/calendar.client";
import { GoogleCalendarError } from "../integrations/google/calendar.error";
import { toCalendars, toEventChanges } from "../integrations/google/calendar.mapper";
import type { CalendarConnectionRepository } from "../repositories/calendar-connection.repository";
import type { CalendarEventRepository } from "../repositories/calendar-event.repository";
import type { CalendarRepository } from "../repositories/calendar.repository";
import type {
  CalendarCredentialService,
  ConnectionCredentials,
} from "./calendar-credential.service";

export type CalendarEventSyncResult = {
  calendarId: string;
  outcome: CalendarEventSyncOutcome;
  saved: number;
  deleted: number;
};

export type CalendarSyncResult = {
  outcome: CalendarSyncOutcome;
  calendars: CalendarEventSyncResult[];
};

export type CalendarListSyncResult = {
  outcome: CalendarSyncOutcome;
  calendarIds: string[];
};

type SyncConnection = ConnectionCredentials & {
  userId: string;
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

const hasReason = (error: unknown, ...reasons: GoogleCalendarErrorReason[]) =>
  error instanceof GoogleCalendarError && reasons.includes(error.reason);

function reconnectReasonOf(error: unknown): CalendarConnectionError | null {
  if (hasReason(error, GoogleCalendarErrorReason.UNAUTHORIZED)) {
    return CalendarConnectionError.UNAUTHORIZED;
  }
  if (hasReason(error, GoogleCalendarErrorReason.FORBIDDEN)) {
    return CalendarConnectionError.FORBIDDEN;
  }
  return null;
}

const emptyResult = (
  calendarId: string,
  outcome: CalendarEventSyncOutcome,
): CalendarEventSyncResult => ({ calendarId, outcome, saved: 0, deleted: 0 });

const statusesToSync: Record<CalendarSyncMode, CalendarConnectionStatus[]> = {
  [CalendarSyncMode.INCREMENTAL]: [CalendarConnectionStatus.ACTIVE],
  [CalendarSyncMode.FULL]: [CalendarConnectionStatus.ACTIVE, CalendarConnectionStatus.ERROR],
};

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
    private readonly credentials: CalendarCredentialService,
  ) {}

  async connectionsToSync(mode: CalendarSyncMode) {
    const rows = await this.connections.listForSync(statusesToSync[mode]);
    return rows.map((row) => row.id);
  }

  async syncConnection(connectionId: string, mode: CalendarSyncMode): Promise<CalendarSyncResult> {
    const list = await this.syncCalendarList(connectionId);
    if (list.outcome !== CalendarSyncOutcome.SYNCED) {
      return { outcome: list.outcome, calendars: [] };
    }
    const calendars: CalendarEventSyncResult[] = [];
    for (const calendarId of list.calendarIds) {
      const result = await this.syncCalendar(connectionId, calendarId, mode);
      if (result.outcome === CalendarEventSyncOutcome.NEEDS_RECONNECT) {
        return { outcome: CalendarSyncOutcome.NEEDS_RECONNECT, calendars: [] };
      }
      calendars.push(result);
    }
    await this.finishSync(connectionId);
    return { outcome: CalendarSyncOutcome.SYNCED, calendars };
  }

  async syncCalendarList(connectionId: string): Promise<CalendarListSyncResult> {
    const connection = await this.connections.find(connectionId);
    if (!connection) return { outcome: CalendarSyncOutcome.NOT_FOUND, calendarIds: [] };
    return this.reconnectOnAuthError<CalendarListSyncResult>(
      connection.id,
      async () => {
        const client = await this.credentials.clientFor(connection);
        const calendars = await this.syncCalendars(connection, client);
        return {
          outcome: CalendarSyncOutcome.SYNCED,
          calendarIds: calendars.map((calendar) => calendar.id),
        };
      },
      { outcome: CalendarSyncOutcome.NEEDS_RECONNECT, calendarIds: [] },
    );
  }

  async syncCalendar(
    connectionId: string,
    calendarId: string,
    mode: CalendarSyncMode,
  ): Promise<CalendarEventSyncResult> {
    const connection = await this.connections.find(connectionId);
    const calendar = await this.calendars.findForSync(connectionId, calendarId);
    if (!connection || !calendar) return emptyResult(calendarId, CalendarEventSyncOutcome.SKIPPED);
    return this.reconnectOnAuthError(
      connection.id,
      async () => {
        const client = await this.credentials.clientFor(connection);
        return this.syncCalendarEvents(connection.userId, calendar, client, mode);
      },
      emptyResult(calendarId, CalendarEventSyncOutcome.NEEDS_RECONNECT),
    );
  }

  async finishSync(connectionId: string) {
    await this.connections.markSynced(connectionId, new Date());
  }

  private async reconnectOnAuthError<T>(
    connectionId: string,
    run: () => Promise<T>,
    needsReconnect: T,
  ): Promise<T> {
    try {
      return await run();
    } catch (error) {
      const reason = reconnectReasonOf(error);
      if (!reason) throw error;
      await this.connections.markFailed(connectionId, reason);
      return needsReconnect;
    }
  }

  private async syncCalendars(connection: SyncConnection, client: OAuth2Client) {
    const found = toCalendars(await this.google.listCalendars(client));
    const saved = await this.calendars.upsertMany(connection.userId, connection.id, found);
    await this.calendars.deleteMissing(
      connection.id,
      found.map((entry) => entry.externalId),
    );
    return saved.filter((entry) => entry.accessRole !== CalendarAccessRole.FREE_BUSY);
  }

  private async syncCalendarEvents(
    userId: string,
    calendar: SyncCalendar,
    client: OAuth2Client,
    mode: CalendarSyncMode,
  ): Promise<CalendarEventSyncResult> {
    try {
      const counts = await this.syncEvents(userId, calendar, client, mode);
      return { calendarId: calendar.id, outcome: CalendarEventSyncOutcome.SYNCED, ...counts };
    } catch (error) {
      if (
        !hasReason(error, GoogleCalendarErrorReason.NOT_FOUND, GoogleCalendarErrorReason.FORBIDDEN)
      ) {
        throw error;
      }
      return emptyResult(calendar.id, CalendarEventSyncOutcome.SKIPPED);
    }
  }

  private async syncEvents(
    userId: string,
    calendar: SyncCalendar,
    client: OAuth2Client,
    mode: CalendarSyncMode,
  ): Promise<EventCounts> {
    if (mode === CalendarSyncMode.INCREMENTAL && calendar.syncToken) {
      try {
        return await this.syncChanges(userId, calendar, client, calendar.syncToken);
      } catch (error) {
        if (!hasReason(error, GoogleCalendarErrorReason.SYNC_TOKEN_EXPIRED)) throw error;
        await this.calendars.clearSyncToken(calendar.id);
      }
    }
    return this.syncAll(userId, calendar, client);
  }

  private async syncChanges(
    userId: string,
    calendar: SyncCalendar,
    client: OAuth2Client,
    syncToken: string,
  ): Promise<EventCounts> {
    const pages = this.google.listEventsSince(client, calendar.externalId, syncToken);
    const result = await this.savePages(userId, calendar.id, pages);
    await this.saveSyncToken(calendar.id, result.nextSyncToken);
    return { saved: result.savedIds.length, deleted: result.deleted };
  }

  private async syncAll(
    userId: string,
    calendar: SyncCalendar,
    client: OAuth2Client,
  ): Promise<EventCounts> {
    const { from, to } = syncWindow(new Date());
    const pages = this.google.listEventsBetween(client, calendar.externalId, from, to);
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
