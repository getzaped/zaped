import z from "zod";

import { protectedProcedure } from "../app/procedures";
import {
  calendarConnectionOutput,
  calendarDefaultInput,
  calendarDefaultOutput,
  calendarEventOutput,
  calendarEventRangeInput,
  calendarOutput,
  calendarVisibilityInput,
} from "../dto/calendar.dto";
import type { CalendarService } from "../services/calendar.service";

export function calendarRoutes(calendars: CalendarService) {
  return {
    getConnections: protectedProcedure
      .route({ method: "GET", path: "/calendar/connections" })
      .output(z.array(calendarConnectionOutput))
      .handler(({ context }) => calendars.getConnections(context.session.user.id)),
    setVisibility: protectedProcedure
      .route({ method: "PATCH", path: "/calendar/calendars/{calendarId}" })
      .input(calendarVisibilityInput)
      .output(calendarOutput)
      .handler(({ input, context }) => calendars.setVisibility(context.session.user.id, input)),
    setDefault: protectedProcedure
      .route({ method: "PUT", path: "/calendar/default" })
      .input(calendarDefaultInput)
      .output(calendarDefaultOutput)
      .handler(({ input, context }) => calendars.setDefault(context.session.user.id, input)),
    getEvents: protectedProcedure
      .route({ method: "GET", path: "/calendar/events" })
      .input(calendarEventRangeInput)
      .output(z.array(calendarEventOutput))
      .handler(({ input, context }) => calendars.getEvents(context.session.user.id, input)),
  };
}
