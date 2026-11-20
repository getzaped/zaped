import type { Database } from "@zaped/db";
import { calendarConnection } from "@zaped/db/schema/calendar";
import { and, asc, eq } from "drizzle-orm";

import { CalendarConnectionStatus } from "../constants/calendar";

export class CalendarConnectionRepository {
  constructor(private readonly db: Database) {}

  listOwned(userId: string) {
    return this.db
      .select()
      .from(calendarConnection)
      .where(eq(calendarConnection.userId, userId))
      .orderBy(asc(calendarConnection.createdAt));
  }

  async findOwned(userId: string, id: string) {
    const [row] = await this.db
      .select()
      .from(calendarConnection)
      .where(and(eq(calendarConnection.id, id), eq(calendarConnection.userId, userId)));
    return row;
  }

  async find(id: string) {
    const [row] = await this.db
      .select()
      .from(calendarConnection)
      .where(eq(calendarConnection.id, id));
    return row;
  }

  listActive() {
    return this.db
      .select()
      .from(calendarConnection)
      .where(eq(calendarConnection.status, CalendarConnectionStatus.ACTIVE));
  }

  async saveAccessToken(id: string, accessToken: string, accessTokenExpiresAt: Date) {
    await this.db
      .update(calendarConnection)
      .set({ accessToken, accessTokenExpiresAt, updatedAt: new Date() })
      .where(eq(calendarConnection.id, id));
  }

  async markSynced(id: string, syncedAt: Date) {
    const [row] = await this.db
      .update(calendarConnection)
      .set({ status: CalendarConnectionStatus.ACTIVE, lastError: null, lastSyncedAt: syncedAt })
      .where(eq(calendarConnection.id, id))
      .returning();
    return row;
  }

  async markFailed(id: string, error: string) {
    const [row] = await this.db
      .update(calendarConnection)
      .set({ status: CalendarConnectionStatus.ERROR, lastError: error })
      .where(eq(calendarConnection.id, id))
      .returning();
    return row;
  }

  async deleteOwned(userId: string, id: string) {
    const [row] = await this.db
      .delete(calendarConnection)
      .where(and(eq(calendarConnection.id, id), eq(calendarConnection.userId, userId)))
      .returning();
    return row;
  }
}
