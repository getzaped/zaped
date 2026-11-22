import { ORPCError } from "@orpc/server";
import type { OAuth2Client } from "google-auth-library";

import {
  CALENDAR_ERRORS,
  CalendarConnectionError,
  GoogleCalendarErrorReason,
} from "../constants/calendar";
import type {
  CalendarEventCreateInput,
  CalendarEventIdInput,
  CalendarEventRespondInput,
  CalendarEventUpdateInput,
} from "../dto/calendar.dto";
import type { GoogleCalendarClient } from "../integrations/google/calendar.client";
import { GoogleCalendarError } from "../integrations/google/calendar.error";
import { toEvent, toGoogleEvent, withSelfResponse } from "../integrations/google/calendar.mapper";
import type { CalendarConnectionRepository } from "../repositories/calendar-connection.repository";
import type { CalendarEventRepository } from "../repositories/calendar-event.repository";
import type { CalendarRepository } from "../repositories/calendar.repository";
import { assertEditable, assertInvited, assertWritable, withEventAccess } from "./calendar-access";
import type { CalendarCredentialService } from "./calendar-credential.service";

type WriteTarget = {
  id: string;
  externalId: string;
  connectionId: string;
  accessRole: string;
};

type OwnedEvent = {
  id: string;
  externalId: string;
  etag: string;
  calendarId: string;
  calendarExternalId: string;
  connectionId: string;
  accessRole: string;
  attendees: { isSelf: boolean; isOrganizer: boolean }[];
};

const hasReason = (error: unknown, ...reasons: GoogleCalendarErrorReason[]) =>
  error instanceof GoogleCalendarError && reasons.includes(error.reason);

const isGone = (error: unknown) =>
  hasReason(error, GoogleCalendarErrorReason.NOT_FOUND, GoogleCalendarErrorReason.GONE);

function toRouteError(error: unknown) {
  if (hasReason(error, GoogleCalendarErrorReason.CONFLICT)) {
    return new ORPCError("CONFLICT", { message: CALENDAR_ERRORS.EVENT_CONFLICT, cause: error });
  }
  if (hasReason(error, GoogleCalendarErrorReason.FORBIDDEN)) {
    return new ORPCError("FORBIDDEN", { message: CALENDAR_ERRORS.GOOGLE_FORBIDDEN, cause: error });
  }
  if (hasReason(error, GoogleCalendarErrorReason.RATE_LIMITED)) {
    return new ORPCError("TOO_MANY_REQUESTS", {
      message: CALENDAR_ERRORS.GOOGLE_RATE_LIMITED,
      cause: error,
    });
  }
  return error;
}

export class CalendarEventService {
  constructor(
    private readonly events: CalendarEventRepository,
    private readonly calendars: CalendarRepository,
    private readonly connections: CalendarConnectionRepository,
    private readonly google: GoogleCalendarClient,
    private readonly credentials: CalendarCredentialService,
  ) {}

  async create(userId: string, { calendarId, ...fields }: CalendarEventCreateInput) {
    const target = await this.writeTarget(userId, calendarId);
    const created = await this.write(target.connectionId, (client) =>
      this.google.insertEvent(client, target.externalId, toGoogleEvent(fields)),
    );
    return this.save(userId, target.id, created);
  }

  async update(userId: string, { id, ...fields }: CalendarEventUpdateInput) {
    const event = await this.ownedEvent(userId, id);
    const updated = await this.write(
      event.connectionId,
      (client) =>
        this.google.patchEvent(
          client,
          event.calendarExternalId,
          event.externalId,
          event.etag,
          toGoogleEvent(fields),
        ),
      (client) => this.refresh(userId, event, client),
    );
    return this.save(userId, event.calendarId, updated);
  }

  async delete(userId: string, { id }: CalendarEventIdInput) {
    const event = await this.ownedEvent(userId, id);
    await this.write(
      event.connectionId,
      (client) =>
        this.google
          .deleteEvent(client, event.calendarExternalId, event.externalId, event.etag)
          .catch((error: unknown) => {
            if (!isGone(error)) throw error;
          }),
      (client) => this.refresh(userId, event, client),
    );
    await this.events.deleteByExternalIds(event.calendarId, [event.externalId]);
    return { id };
  }

  async respond(userId: string, { id, response }: CalendarEventRespondInput) {
    const event = await this.events.findOwnedForWrite(userId, id);
    if (!event) throw new ORPCError("NOT_FOUND", { message: CALENDAR_ERRORS.EVENT_NOT_FOUND });
    assertInvited(event.accessRole, event.attendees);
    const updated = await this.write(
      event.connectionId,
      async (client) => {
        const fresh = await this.google.getEvent(
          client,
          event.calendarExternalId,
          event.externalId,
        );
        const reply = withSelfResponse(fresh, response);
        if (!reply) throw new ORPCError("FORBIDDEN", { message: CALENDAR_ERRORS.NOT_INVITED });
        return this.google.patchEvent(
          client,
          event.calendarExternalId,
          event.externalId,
          reply.etag,
          { attendees: reply.attendees },
        );
      },
      (client) => this.refresh(userId, event, client),
    );
    return this.save(userId, event.calendarId, updated);
  }

  private async writeTarget(userId: string, calendarId: string | undefined): Promise<WriteTarget> {
    const target = calendarId
      ? await this.calendars.findOwnedWriteTarget(userId, calendarId)
      : await this.calendars.findDefaultWriteTarget(userId);
    if (!target) {
      throw new ORPCError("NOT_FOUND", { message: CALENDAR_ERRORS.CALENDAR_NOT_FOUND });
    }
    assertWritable(target.accessRole);
    return target;
  }

  private async ownedEvent(userId: string, id: string): Promise<OwnedEvent> {
    const event = await this.events.findOwnedForWrite(userId, id);
    if (!event) throw new ORPCError("NOT_FOUND", { message: CALENDAR_ERRORS.EVENT_NOT_FOUND });
    assertEditable(event.accessRole, event.attendees);
    return event;
  }

  private async write<T>(
    connectionId: string,
    run: (client: OAuth2Client) => Promise<T>,
    onConflict?: (client: OAuth2Client) => Promise<void>,
  ): Promise<T> {
    const connection = await this.connections.find(connectionId);
    if (!connection) {
      throw new ORPCError("NOT_FOUND", { message: CALENDAR_ERRORS.CONNECTION_NOT_FOUND });
    }
    const client = await this.credentials
      .clientFor(connection)
      .catch((error: unknown) => this.failWrite(connection.id, error));
    return run(client).catch(async (error: unknown) => {
      if (onConflict && hasReason(error, GoogleCalendarErrorReason.CONFLICT)) {
        await onConflict(client);
      }
      return this.failWrite(connection.id, error);
    });
  }

  private async failWrite(connectionId: string, error: unknown): Promise<never> {
    if (hasReason(error, GoogleCalendarErrorReason.UNAUTHORIZED)) {
      await this.connections.markFailed(connectionId, CalendarConnectionError.UNAUTHORIZED);
      throw new ORPCError("PRECONDITION_FAILED", {
        message: CALENDAR_ERRORS.NEEDS_RECONNECT,
        cause: error,
      });
    }
    throw toRouteError(error);
  }

  private async refresh(userId: string, event: OwnedEvent, client: OAuth2Client) {
    const latest = await this.google
      .getEvent(client, event.calendarExternalId, event.externalId)
      .then(toEvent)
      .catch((error: unknown) => {
        if (!isGone(error)) throw error;
        return null;
      });
    if (latest) {
      await this.events.upsertOne(userId, event.calendarId, latest);
      return;
    }
    await this.events.deleteByExternalIds(event.calendarId, [event.externalId]);
  }

  private async save(userId: string, calendarId: string, item: unknown) {
    const event = toEvent(item);
    if (!event) throw new ORPCError("INTERNAL_SERVER_ERROR");
    const row = await this.events.upsertOne(userId, calendarId, event);
    const saved = row && (await this.events.findForPlanner(userId, row.id));
    if (!saved) throw new ORPCError("INTERNAL_SERVER_ERROR");
    return withEventAccess(saved);
  }
}
