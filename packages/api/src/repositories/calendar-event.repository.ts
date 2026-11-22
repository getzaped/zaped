import type { Database } from "@zaped/db";
import { calendar, calendarEvent } from "@zaped/db/schema/calendar";
import { excluded } from "@zaped/db/upsert";
import { and, asc, eq, getColumns, gt, inArray, lt, notInArray, or } from "drizzle-orm";

import type { CalendarEventInput } from "../dto/calendar.dto";

export type CalendarEventRange = {
  from: Date;
  to: Date;
  fromDay: string;
  toDay: string;
};

const onExternalIdConflict = () => ({
  target: [calendarEvent.calendarId, calendarEvent.externalId],
  set: {
    recurringEventId: excluded(calendarEvent.recurringEventId),
    etag: excluded(calendarEvent.etag),
    externalUpdatedAt: excluded(calendarEvent.externalUpdatedAt),
    status: excluded(calendarEvent.status),
    title: excluded(calendarEvent.title),
    description: excluded(calendarEvent.description),
    location: excluded(calendarEvent.location),
    conferenceUrl: excluded(calendarEvent.conferenceUrl),
    htmlLink: excluded(calendarEvent.htmlLink),
    isAllDay: excluded(calendarEvent.isAllDay),
    startsAt: excluded(calendarEvent.startsAt),
    endsAt: excluded(calendarEvent.endsAt),
    startDate: excluded(calendarEvent.startDate),
    endDate: excluded(calendarEvent.endDate),
    timeZone: excluded(calendarEvent.timeZone),
    attendees: excluded(calendarEvent.attendees),
    responseStatus: excluded(calendarEvent.responseStatus),
    isBusy: excluded(calendarEvent.isBusy),
    updatedAt: new Date(),
  },
});

const plannerColumns = {
  ...getColumns(calendarEvent),
  calendarColor: calendar.color,
  calendarName: calendar.name,
  calendarAccessRole: calendar.accessRole,
};

export class CalendarEventRepository {
  constructor(private readonly db: Database) {}

  listInRange(userId: string, range: CalendarEventRange) {
    return this.db
      .select(plannerColumns)
      .from(calendarEvent)
      .innerJoin(calendar, eq(calendar.id, calendarEvent.calendarId))
      .where(
        and(
          eq(calendarEvent.userId, userId),
          eq(calendar.isVisible, true),
          or(
            and(
              eq(calendarEvent.isAllDay, false),
              lt(calendarEvent.startsAt, range.to),
              gt(calendarEvent.endsAt, range.from),
            ),
            and(
              eq(calendarEvent.isAllDay, true),
              lt(calendarEvent.startDate, range.toDay),
              gt(calendarEvent.endDate, range.fromDay),
            ),
          ),
        ),
      )
      .orderBy(asc(calendarEvent.startDate), asc(calendarEvent.startsAt));
  }

  async findOwnedForWrite(userId: string, id: string) {
    const [row] = await this.db
      .select({
        id: calendarEvent.id,
        externalId: calendarEvent.externalId,
        etag: calendarEvent.etag,
        calendarId: calendarEvent.calendarId,
        calendarExternalId: calendar.externalId,
        connectionId: calendar.connectionId,
        accessRole: calendar.accessRole,
        attendees: calendarEvent.attendees,
      })
      .from(calendarEvent)
      .innerJoin(calendar, eq(calendar.id, calendarEvent.calendarId))
      .where(and(eq(calendarEvent.id, id), eq(calendarEvent.userId, userId)));
    return row;
  }

  async upsertMany(userId: string, calendarId: string, events: CalendarEventInput[]) {
    if (events.length === 0) return;
    await this.db
      .insert(calendarEvent)
      .values(events.map((values) => ({ ...values, userId, calendarId })))
      .onConflictDoUpdate(onExternalIdConflict());
  }

  async findForPlanner(userId: string, id: string) {
    const [row] = await this.db
      .select(plannerColumns)
      .from(calendarEvent)
      .innerJoin(calendar, eq(calendar.id, calendarEvent.calendarId))
      .where(and(eq(calendarEvent.id, id), eq(calendarEvent.userId, userId)));
    return row;
  }

  async upsertOne(userId: string, calendarId: string, event: CalendarEventInput) {
    const [row] = await this.db
      .insert(calendarEvent)
      .values({ ...event, userId, calendarId })
      .onConflictDoUpdate(onExternalIdConflict())
      .returning();
    return row;
  }

  async deleteByExternalIds(calendarId: string, externalIds: string[]) {
    if (externalIds.length === 0) return [];
    return this.db
      .delete(calendarEvent)
      .where(
        and(
          eq(calendarEvent.calendarId, calendarId),
          inArray(calendarEvent.externalId, externalIds),
        ),
      )
      .returning({ id: calendarEvent.id });
  }

  deleteMissing(calendarId: string, externalIds: string[]) {
    return this.db
      .delete(calendarEvent)
      .where(
        and(
          eq(calendarEvent.calendarId, calendarId),
          notInArray(calendarEvent.externalId, externalIds),
        ),
      )
      .returning({ id: calendarEvent.id });
  }
}
