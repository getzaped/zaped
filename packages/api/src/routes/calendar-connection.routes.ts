import { protectedProcedure, publicProcedure } from "../app/procedures";
import { GOOGLE_OAUTH } from "../constants/calendar";
import {
  calendarConnectCompleteInput,
  calendarConnectInput,
  calendarConnectionIdInput,
  calendarConnectOutcomeOutput,
  calendarConnectOutput,
  calendarDisconnectOutput,
  calendarSyncOutput,
  googleCallbackInput,
  googleCallbackOutput,
} from "../dto/calendar.dto";
import type { CalendarConnectionService } from "../services/calendar-connection.service";

export function calendarConnectionRoutes(connections: CalendarConnectionService) {
  return {
    connect: protectedProcedure
      .route({ method: "POST", path: "/calendar/connections" })
      .input(calendarConnectInput)
      .output(calendarConnectOutput)
      .handler(({ input, context }) => connections.connect(context.session.user.id, input)),
    complete: protectedProcedure
      .route({ method: "POST", path: "/calendar/connections/complete" })
      .input(calendarConnectCompleteInput)
      .output(calendarConnectOutcomeOutput)
      .handler(({ input, context }) => connections.completeConnect(context.session.user.id, input)),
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
      .route({ method: "DELETE", path: "/calendar/connections/{id}" })
      .input(calendarConnectionIdInput)
      .output(calendarDisconnectOutput)
      .handler(({ input, context }) => connections.disconnect(context.session.user.id, input)),
    sync: protectedProcedure
      .route({ method: "POST", path: "/calendar/connections/{id}/sync" })
      .input(calendarConnectionIdInput)
      .output(calendarSyncOutput)
      .handler(({ input, context }) => connections.sync(context.session.user.id, input)),
  };
}
