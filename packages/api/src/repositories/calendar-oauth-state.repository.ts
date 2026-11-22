import type { Database } from "@zaped/db";
import { calendarOAuthState } from "@zaped/db/schema/calendar";
import { and, eq, gt, lte } from "drizzle-orm";

export class CalendarOAuthStateRepository {
  constructor(private readonly db: Database) {}

  async create(userId: string, codeVerifier: string, expiresAt: Date, client: string) {
    const [row] = await this.db
      .insert(calendarOAuthState)
      .values({ userId, codeVerifier, expiresAt, client })
      .returning({ id: calendarOAuthState.id });
    return row;
  }

  async findClient(id: string, now: Date) {
    const [row] = await this.db
      .select({ client: calendarOAuthState.client })
      .from(calendarOAuthState)
      .where(and(eq(calendarOAuthState.id, id), gt(calendarOAuthState.expiresAt, now)));
    return row?.client;
  }

  async consume(userId: string, id: string, now: Date) {
    const [row] = await this.db
      .delete(calendarOAuthState)
      .where(
        and(
          eq(calendarOAuthState.id, id),
          eq(calendarOAuthState.userId, userId),
          gt(calendarOAuthState.expiresAt, now),
        ),
      )
      .returning();
    return row;
  }

  async deleteExpired(userId: string, now: Date) {
    await this.db
      .delete(calendarOAuthState)
      .where(and(eq(calendarOAuthState.userId, userId), lte(calendarOAuthState.expiresAt, now)));
  }
}
