import { publicProcedure } from "../app/procedures";
import { CALENDAR_CHANNELS } from "../constants/calendar";
import { googleNotificationInput, googleNotificationOutput } from "../dto/calendar.dto";
import type { CalendarChannelService } from "../services/calendar-channel.service";

export function calendarChannelRoutes(channels: CalendarChannelService) {
  return {
    notify: publicProcedure
      .route({
        method: "POST",
        path: CALENDAR_CHANNELS.NOTIFICATION_PATH,
        inputStructure: "detailed",
        successStatus: 200,
      })
      .input(googleNotificationInput)
      .output(googleNotificationOutput)
      .handler(async ({ input: { headers } }) => {
        await channels.handleNotification({
          channelId: headers["x-goog-channel-id"],
          token: headers["x-goog-channel-token"],
          state: headers["x-goog-resource-state"],
        });
        return {};
      }),
  };
}
