import type { Database } from "@zaped/db";
import { calendar, calendarEvent } from "@zaped/db/schema/calendar";
import { and, asc, eq, getColumns, gt, inArray, lt, notInArray, or } from "drizzle-orm";

import { CALENDAR_EVENT } from "../constants/calendar";
import { excluded } from "./sql";

type CalendarEventValues = Omit<
  typeof calendarEvent.$inferInsert,
  "id" | "userId" | "calendarId" | "createdAt" | "updatedAt"
>;

export type CalendarEventRange = {
  from: Date;
  to: Date;
  fromDay: string;
  toDay: string;
};

const batchesOf = <T>(items: T[], size: number) =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  );

export class CalendarEventRepository {
  constructor(private readonly db: Database) {}

  listInRange(userId: string, range: CalendarEventRange) {
    return this.db
      .select(getColumns(calendarEvent))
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

  async upsertMany(userId: string, calendarId: string, events: CalendarEventValues[]) {
    for (const batch of batchesOf(events, CALENDAR_EVENT.BATCH_SIZE)) {
      await this.db
        .insert(calendarEvent)
        .values(batch.map((values) => ({ ...values, userId, calendarId })))
        .onConflictDoUpdate({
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
    }
  }

  deleteByExternalIds(calendarId: string, externalIds: string[]) {
    return this.db
      .delete(calendarEvent)
      .where(
        and(
          eq(calendarEvent.calendarId, calendarId),
          inArray(calendarEvent.externalId, externalIds),
        ),
      );
  }

  deleteMissing(calendarId: string, externalIds: string[]) {
    return this.db
      .delete(calendarEvent)
      .where(
        and(
          eq(calendarEvent.calendarId, calendarId),
          notInArray(calendarEvent.externalId, externalIds),
        ),
      );
  }
}
