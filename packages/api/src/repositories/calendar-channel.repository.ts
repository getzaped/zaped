import type { Database } from "@zaped/db";
import { calendar, calendarChannel } from "@zaped/db/schema/calendar";
import { eq, inArray } from "drizzle-orm";

export type CalendarChannelInput = {
  id: string;
  calendarId: string;
  userId: string;
  resourceId: string;
  token: string;
  expiresAt: Date;
};

export class CalendarChannelRepository {
  constructor(private readonly db: Database) {}

  listForConnection(connectionId: string) {
    return this.db
      .select({
        id: calendarChannel.id,
        calendarId: calendarChannel.calendarId,
        resourceId: calendarChannel.resourceId,
        expiresAt: calendarChannel.expiresAt,
      })
      .from(calendarChannel)
      .innerJoin(calendar, eq(calendar.id, calendarChannel.calendarId))
      .where(eq(calendar.connectionId, connectionId));
  }

  async findForNotification(id: string) {
    const [row] = await this.db
      .select({
        id: calendarChannel.id,
        token: calendarChannel.token,
        connectionId: calendar.connectionId,
      })
      .from(calendarChannel)
      .innerJoin(calendar, eq(calendar.id, calendarChannel.calendarId))
      .where(eq(calendarChannel.id, id));
    return row;
  }

  async replace(input: CalendarChannelInput) {
    await this.db
      .insert(calendarChannel)
      .values(input)
      .onConflictDoUpdate({
        target: calendarChannel.calendarId,
        set: {
          id: input.id,
          resourceId: input.resourceId,
          token: input.token,
          expiresAt: input.expiresAt,
          createdAt: new Date(),
        },
      });
  }

  async deleteForConnection(connectionId: string) {
    await this.db
      .delete(calendarChannel)
      .where(
        inArray(
          calendarChannel.calendarId,
          this.db
            .select({ id: calendar.id })
            .from(calendar)
            .where(eq(calendar.connectionId, connectionId)),
        ),
      );
  }
}
