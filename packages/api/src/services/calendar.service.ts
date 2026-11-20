import { ORPCError } from "@orpc/server";

import { CALENDAR_ERRORS } from "../constants/calendar";
import type { CalendarEventRangeInput, CalendarVisibilityInput } from "../dto/calendar.dto";
import type { CalendarConnectionRepository } from "../repositories/calendar-connection.repository";
import type { CalendarEventRepository } from "../repositories/calendar-event.repository";
import type { CalendarRepository } from "../repositories/calendar.repository";

export class CalendarService {
  constructor(
    private readonly connections: CalendarConnectionRepository,
    private readonly calendars: CalendarRepository,
    private readonly events: CalendarEventRepository,
  ) {}

  async getConnections(userId: string) {
    const [connections, calendars] = await Promise.all([
      this.connections.listOwned(userId),
      this.calendars.listOwned(userId),
    ]);
    return connections.map((connection) => ({
      ...connection,
      calendars: calendars.filter((entry) => entry.connectionId === connection.id),
    }));
  }

  async setVisibility(userId: string, { calendarId, isVisible }: CalendarVisibilityInput) {
    const updated = await this.calendars.setVisibility(userId, calendarId, isVisible);
    if (!updated) throw new ORPCError("NOT_FOUND", { message: CALENDAR_ERRORS.CALENDAR_NOT_FOUND });
    return updated;
  }

  getEvents(userId: string, range: CalendarEventRangeInput) {
    return this.events.listInRange(userId, range);
  }
}
