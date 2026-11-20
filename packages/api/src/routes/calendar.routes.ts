import { protectedProcedure } from "../app/procedures";
import {
  calendarDefaultInput,
  calendarEventRangeInput,
  calendarVisibilityInput,
} from "../dto/calendar.dto";
import type { CalendarService } from "../services/calendar.service";

export function calendarRoutes(calendars: CalendarService) {
  return {
    getConnections: protectedProcedure.handler(({ context }) =>
      calendars.getConnections(context.session.user.id),
    ),
    setVisibility: protectedProcedure
      .input(calendarVisibilityInput)
      .handler(({ input, context }) => calendars.setVisibility(context.session.user.id, input)),
    setDefault: protectedProcedure
      .input(calendarDefaultInput)
      .handler(({ input, context }) => calendars.setDefault(context.session.user.id, input)),
    getEvents: protectedProcedure
      .input(calendarEventRangeInput)
      .handler(({ input, context }) => calendars.getEvents(context.session.user.id, input)),
  };
}
