import { protectedProcedure } from "../app/procedures";
import {
  calendarEventCreateInput,
  calendarEventIdInput,
  calendarEventIdOutput,
  calendarEventOutput,
  calendarEventRespondInput,
  calendarEventUpdateInput,
} from "../dto/calendar.dto";
import type { CalendarEventService } from "../services/calendar-event.service";

export function calendarEventRoutes(events: CalendarEventService) {
  return {
    create: protectedProcedure
      .route({ method: "POST", path: "/calendar/events" })
      .input(calendarEventCreateInput)
      .output(calendarEventOutput)
      .handler(({ input, context }) => events.create(context.session.user.id, input)),
    update: protectedProcedure
      .route({ method: "PATCH", path: "/calendar/events/{id}" })
      .input(calendarEventUpdateInput)
      .output(calendarEventOutput)
      .handler(({ input, context }) => events.update(context.session.user.id, input)),
    respond: protectedProcedure
      .route({ method: "POST", path: "/calendar/events/{id}/respond" })
      .input(calendarEventRespondInput)
      .output(calendarEventOutput)
      .handler(({ input, context }) => events.respond(context.session.user.id, input)),
    delete: protectedProcedure
      .route({ method: "DELETE", path: "/calendar/events/{id}" })
      .input(calendarEventIdInput)
      .output(calendarEventIdOutput)
      .handler(({ input, context }) => events.delete(context.session.user.id, input)),
  };
}
