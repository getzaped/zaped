import { protectedProcedure } from "../app/procedures";
import {
  calendarEventCreateInput,
  calendarEventIdInput,
  calendarEventUpdateInput,
} from "../dto/calendar.dto";
import type { CalendarEventService } from "../services/calendar-event.service";

export function calendarEventRoutes(events: CalendarEventService) {
  return {
    create: protectedProcedure
      .input(calendarEventCreateInput)
      .handler(({ input, context }) => events.create(context.session.user.id, input)),
    update: protectedProcedure
      .input(calendarEventUpdateInput)
      .handler(({ input, context }) => events.update(context.session.user.id, input)),
    delete: protectedProcedure
      .input(calendarEventIdInput)
      .handler(({ input, context }) => events.delete(context.session.user.id, input)),
  };
}
