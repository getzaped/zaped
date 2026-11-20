import type { Database } from "@zaped/db";
import { calendarConnection } from "@zaped/db/schema/calendar";
import { and, asc, eq, inArray } from "drizzle-orm";

import { CalendarConnectionStatus } from "../constants/calendar";
import type { CalendarConnectionInput } from "../dto/calendar.dto";

const publicColumns = {
  id: calendarConnection.id,
  email: calendarConnection.email,
  status: calendarConnection.status,
  lastError: calendarConnection.lastError,
  lastSyncedAt: calendarConnection.lastSyncedAt,
  createdAt: calendarConnection.createdAt,
};

export class CalendarConnectionRepository {
  constructor(private readonly db: Database) {}

  listOwned(userId: string) {
    return this.db
      .select(publicColumns)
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

  listForSync(statuses: CalendarConnectionStatus[]) {
    return this.db
      .select({ id: calendarConnection.id })
      .from(calendarConnection)
      .where(inArray(calendarConnection.status, statuses))
      .orderBy(asc(calendarConnection.createdAt));
  }

  async upsertForGoogleAccount(input: CalendarConnectionInput) {
    const [row] = await this.db
      .insert(calendarConnection)
      .values({ ...input, status: CalendarConnectionStatus.ACTIVE })
      .onConflictDoUpdate({
        target: [calendarConnection.userId, calendarConnection.googleAccountId],
        set: {
          email: input.email,
          scope: input.scope,
          refreshToken: input.refreshToken,
          accessToken: input.accessToken,
          accessTokenExpiresAt: input.accessTokenExpiresAt,
          status: CalendarConnectionStatus.ACTIVE,
          lastError: null,
          updatedAt: new Date(),
        },
      })
      .returning({ id: calendarConnection.id });
    return row;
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
