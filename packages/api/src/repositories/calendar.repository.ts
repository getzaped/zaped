import type { Database } from "@zaped/db";
import { calendar, calendarConnection } from "@zaped/db/schema/calendar";
import { preference } from "@zaped/db/schema/preference";
import { excluded } from "@zaped/db/upsert";
import { and, asc, eq, inArray, isNotNull, notInArray, or, sql } from "drizzle-orm";

import { CALENDAR_EVENTS } from "../constants/calendar";

import type { CalendarInput } from "../dto/calendar.dto";

const publicColumns = {
  id: calendar.id,
  connectionId: calendar.connectionId,
  name: calendar.name,
  color: calendar.color,
  accessRole: calendar.accessRole,
  isPrimary: calendar.isPrimary,
  isVisible: calendar.isVisible,
};

const writeTargetColumns = {
  id: calendar.id,
  externalId: calendar.externalId,
  connectionId: calendar.connectionId,
  accessRole: calendar.accessRole,
};

export class CalendarRepository {
  constructor(private readonly db: Database) {}

  listOwned(userId: string) {
    return this.db
      .select(publicColumns)
      .from(calendar)
      .where(eq(calendar.userId, userId))
      .orderBy(asc(calendar.createdAt));
  }

  listByConnection(connectionId: string) {
    return this.db.select().from(calendar).where(eq(calendar.connectionId, connectionId));
  }

  async findOwnedWriteTarget(userId: string, id: string) {
    const [row] = await this.db
      .select(writeTargetColumns)
      .from(calendar)
      .where(and(eq(calendar.id, id), eq(calendar.userId, userId)));
    return row;
  }

  async findDefaultWriteTarget(userId: string) {
    const [row] = await this.db
      .select(writeTargetColumns)
      .from(calendar)
      .innerJoin(calendarConnection, eq(calendarConnection.id, calendar.connectionId))
      .leftJoin(
        preference,
        and(eq(preference.userId, calendar.userId), eq(preference.defaultCalendarId, calendar.id)),
      )
      .where(
        and(
          eq(calendar.userId, userId),
          inArray(calendar.accessRole, [...CALENDAR_EVENTS.WRITABLE_ROLES]),
          or(isNotNull(preference.userId), eq(calendar.isPrimary, true)),
        ),
      )
      .orderBy(sql`${preference.userId} is null`, asc(calendarConnection.createdAt))
      .limit(1);
    return row;
  }

  async findForSync(connectionId: string, id: string) {
    const [row] = await this.db
      .select({ id: calendar.id, externalId: calendar.externalId, syncToken: calendar.syncToken })
      .from(calendar)
      .where(and(eq(calendar.id, id), eq(calendar.connectionId, connectionId)));
    return row;
  }

  async upsertMany(userId: string, connectionId: string, calendars: CalendarInput[]) {
    if (calendars.length === 0) return [];
    return this.db
      .insert(calendar)
      .values(calendars.map((values) => ({ ...values, userId, connectionId })))
      .onConflictDoUpdate({
        target: [calendar.connectionId, calendar.externalId],
        set: {
          name: excluded(calendar.name),
          color: excluded(calendar.color),
          timeZone: excluded(calendar.timeZone),
          accessRole: excluded(calendar.accessRole),
          isPrimary: excluded(calendar.isPrimary),
          updatedAt: new Date(),
        },
      })
      .returning();
  }

  deleteMissing(connectionId: string, externalIds: string[]) {
    return this.db
      .delete(calendar)
      .where(
        and(eq(calendar.connectionId, connectionId), notInArray(calendar.externalId, externalIds)),
      )
      .returning({ id: calendar.id });
  }

  async setVisibility(userId: string, id: string, isVisible: boolean) {
    const [row] = await this.db
      .update(calendar)
      .set({ isVisible, updatedAt: new Date() })
      .where(and(eq(calendar.id, id), eq(calendar.userId, userId)))
      .returning(publicColumns);
    return row;
  }

  async saveSyncToken(id: string, syncToken: string, syncedAt: Date) {
    await this.db.update(calendar).set({ syncToken, syncedAt }).where(eq(calendar.id, id));
  }

  async clearSyncToken(id: string) {
    await this.db.update(calendar).set({ syncToken: null }).where(eq(calendar.id, id));
  }
}
