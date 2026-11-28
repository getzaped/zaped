import { protectedProcedure, publicProcedure } from "../app/procedures";
import { GOOGLE_OAUTH } from "../constants/calendar";
import {
  calendarConnectionIdInput,
  googleCallbackInput,
  googleCallbackOutput,
} from "../dto/calendar.dto";
import type { CalendarConnectionService } from "../services/calendar-connection.service";

export function calendarConnectionRoutes(connections: CalendarConnectionService) {
  return {
    connect: protectedProcedure.handler(({ context }) =>
      connections.connect(context.session.user.id),
    ),
    callback: publicProcedure
      .route({
        method: "GET",
        path: GOOGLE_OAUTH.CALLBACK_PATH,
        successStatus: 302,
        outputStructure: "detailed",
      })
      .input(googleCallbackInput)
      .output(googleCallbackOutput)
      .handler(async ({ input, context }) => ({
        headers: { location: await connections.callbackLocation(context.session?.user.id, input) },
      })),
    disconnect: protectedProcedure
      .input(calendarConnectionIdInput)
      .handler(({ input, context }) => connections.disconnect(context.session.user.id, input)),
    sync: protectedProcedure
      .input(calendarConnectionIdInput)
      .handler(({ input, context }) => connections.sync(context.session.user.id, input)),
  };
}
