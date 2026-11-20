import { ORPCError } from "@orpc/server";

import { CALENDAR_ERRORS } from "../constants/calendar";
import type {
  CalendarDefaultInput,
  CalendarEventRangeInput,
  CalendarVisibilityInput,
} from "../dto/calendar.dto";
import type { CalendarConnectionRepository } from "../repositories/calendar-connection.repository";
import type { CalendarEventRepository } from "../repositories/calendar-event.repository";
import type { CalendarRepository } from "../repositories/calendar.repository";
import type { PreferenceRepository } from "../repositories/preference.repository";
import { assertWritable, canEditEvent, canRespondToEvent } from "./calendar-access";

export class CalendarService {
  constructor(
    private readonly connections: CalendarConnectionRepository,
    private readonly calendars: CalendarRepository,
    private readonly events: CalendarEventRepository,
    private readonly preferences: PreferenceRepository,
  ) {}

  async getConnections(userId: string) {
    const [connections, calendars, defaultTarget] = await Promise.all([
      this.connections.listOwned(userId),
      this.calendars.listOwned(userId),
      this.calendars.findDefaultWriteTarget(userId),
    ]);
    return connections.map((connection) => ({
      ...connection,
      calendars: calendars
        .filter((entry) => entry.connectionId === connection.id)
        .map((entry) => ({ ...entry, isDefault: entry.id === defaultTarget?.id })),
    }));
  }

  async setDefault(userId: string, { calendarId }: CalendarDefaultInput) {
    const target = await this.calendars.findOwnedWriteTarget(userId, calendarId);
    if (!target) throw new ORPCError("NOT_FOUND", { message: CALENDAR_ERRORS.CALENDAR_NOT_FOUND });
    assertWritable(target.accessRole);
    await this.preferences.setDefaultCalendar(userId, target.id);
    return { calendarId: target.id };
  }

  async setVisibility(userId: string, { calendarId, isVisible }: CalendarVisibilityInput) {
    const updated = await this.calendars.setVisibility(userId, calendarId, isVisible);
    if (!updated) throw new ORPCError("NOT_FOUND", { message: CALENDAR_ERRORS.CALENDAR_NOT_FOUND });
    return updated;
  }

  async getEvents(userId: string, range: CalendarEventRangeInput) {
    const events = await this.events.listInRange(userId, range);
    return events.map((event) => ({
      ...event,
      isEditable: canEditEvent(event.calendarAccessRole, event.attendees),
      canRespond: canRespondToEvent(event.calendarAccessRole, event.attendees),
    }));
  }
}
