import { protectedProcedure } from "../app/procedures";
import { calendarConnectionIdInput } from "../dto/calendar.dto";
import type { CalendarConnectionService } from "../services/calendar-connection.service";

export function calendarConnectionRoutes(connections: CalendarConnectionService) {
  return {
    connect: protectedProcedure.handler(({ context }) =>
      connections.connect(context.session.user.id),
    ),
    disconnect: protectedProcedure
      .input(calendarConnectionIdInput)
      .handler(({ input, context }) => connections.disconnect(context.session.user.id, input)),
    sync: protectedProcedure
      .input(calendarConnectionIdInput)
      .handler(({ input, context }) => connections.sync(context.session.user.id, input)),
  };
}
