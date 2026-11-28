import type { Database } from "@zaped/db";
import { calendar } from "@zaped/db/schema/calendar";
import { excluded } from "@zaped/db/upsert";
import { and, asc, eq, notInArray } from "drizzle-orm";

import type { CalendarInput } from "../dto/calendar.dto";

export class CalendarRepository {
  constructor(private readonly db: Database) {}

  listOwned(userId: string) {
    return this.db
      .select()
      .from(calendar)
      .where(eq(calendar.userId, userId))
      .orderBy(asc(calendar.createdAt));
  }

  listByConnection(connectionId: string) {
    return this.db.select().from(calendar).where(eq(calendar.connectionId, connectionId));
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
      .set({ isVisible })
      .where(and(eq(calendar.id, id), eq(calendar.userId, userId)))
      .returning();
    return row;
  }

  async saveSyncToken(id: string, syncToken: string, syncedAt: Date) {
    await this.db.update(calendar).set({ syncToken, syncedAt }).where(eq(calendar.id, id));
  }

  async clearSyncToken(id: string) {
    await this.db.update(calendar).set({ syncToken: null }).where(eq(calendar.id, id));
  }
}
