import { randomBytes, randomUUID, timingSafeEqual } from "node:crypto";

import type { JobClient } from "@zaped/jobs";
import z from "zod";

import {
  CALENDAR_CHANNELS,
  CALENDAR_EVENTS,
  CalendarNotificationOutcome,
  CalendarSyncMode,
  GoogleCalendarErrorReason,
} from "../constants/calendar";
import type { GoogleCalendarClient } from "../integrations/google/calendar.client";
import { GoogleCalendarError } from "../integrations/google/calendar.error";
import type { CalendarChannelRepository } from "../repositories/calendar-channel.repository";
import type { CalendarConnectionRepository } from "../repositories/calendar-connection.repository";
import type { CalendarRepository } from "../repositories/calendar.repository";
import type {
  CalendarCredentialService,
  ConnectionCredentials,
} from "./calendar-credential.service";
import { calendarSyncJob } from "./calendar-jobs";

export type CalendarNotification = {
  channelId?: string;
  token?: string;
  state?: string;
};

const channelId = z.uuid();

const writableRoles = new Set<string>(CALENDAR_EVENTS.WRITABLE_ROLES);

const RETRYABLE = new Set<GoogleCalendarErrorReason>([
  GoogleCalendarErrorReason.UNAUTHORIZED,
  GoogleCalendarErrorReason.RATE_LIMITED,
]);

const skipCalendar = (error: unknown) => {
  if (!(error instanceof GoogleCalendarError) || RETRYABLE.has(error.reason)) throw error;
  return null;
};

const ignoreGoogleError = (error: unknown) => {
  if (!(error instanceof GoogleCalendarError)) throw error;
};

const sameSecret = (expected: string, given: string) => {
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
};

export class CalendarChannelService {
  constructor(
    private readonly channels: CalendarChannelRepository,
    private readonly calendars: CalendarRepository,
    private readonly connections: CalendarConnectionRepository,
    private readonly google: GoogleCalendarClient,
    private readonly credentials: CalendarCredentialService,
    private readonly jobs: JobClient,
    private readonly webhookUrl: string | null,
  ) {}

  async ensureChannels(connectionId: string) {
    const address = this.webhookUrl;
    const connection = address ? await this.connections.find(connectionId) : undefined;
    if (!address || !connection) return { opened: 0 };
    const [calendars, open] = await Promise.all([
      this.calendars.listByConnection(connectionId),
      this.channels.listForConnection(connectionId),
    ]);
    const renewBy = Date.now() + CALENDAR_CHANNELS.RENEW_WITHIN_MS;
    const due = calendars
      .filter((entry) => writableRoles.has(entry.accessRole))
      .filter((entry) => {
        const channel = open.find((item) => item.calendarId === entry.id);
        return !channel || channel.expiresAt.getTime() < renewBy;
      });
    if (due.length === 0) return { opened: 0 };

    const client = await this.credentials.clientFor(connection);
    const opened = await Array.fromAsync(due, async (entry) => {
      const id = randomUUID();
      const token = randomBytes(CALENDAR_CHANNELS.TOKEN_BYTES).toString("base64url");
      const watched = await this.google
        .watchEvents(client, entry.externalId, { id, token, address })
        .catch(skipCalendar);
      if (!watched) return false;
      await this.channels.replace({
        id,
        calendarId: entry.id,
        userId: connection.userId,
        token,
        ...watched,
      });
      const previous = open.find((item) => item.calendarId === entry.id);
      if (previous) {
        await this.google
          .stopChannel(client, previous.id, previous.resourceId)
          .catch(ignoreGoogleError);
      }
      return true;
    });
    return { opened: opened.filter(Boolean).length };
  }

  async handleNotification(notification: CalendarNotification) {
    const id = channelId.safeParse(notification.channelId);
    if (!id.success || notification.state === CALENDAR_CHANNELS.SYNC_STATE) {
      return CalendarNotificationOutcome.IGNORED;
    }
    const channel = await this.channels.findForNotification(id.data);
    if (!channel || !notification.token || !sameSecret(channel.token, notification.token)) {
      return CalendarNotificationOutcome.IGNORED;
    }
    await this.jobs.enqueue(
      calendarSyncJob(channel.connectionId),
      channel.connectionId,
      CalendarSyncMode.INCREMENTAL,
    );
    return CalendarNotificationOutcome.QUEUED;
  }

  async stopForConnection(connection: ConnectionCredentials) {
    const open = await this.channels.listForConnection(connection.id);
    if (open.length > 0) {
      await this.credentials
        .clientFor(connection)
        .then((client) =>
          Array.fromAsync(open, (channel) =>
            this.google
              .stopChannel(client, channel.id, channel.resourceId)
              .catch(ignoreGoogleError),
          ),
        )
        .catch(ignoreGoogleError);
    }
    await this.channels.deleteForConnection(connection.id);
  }
}
