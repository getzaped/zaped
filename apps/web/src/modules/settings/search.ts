import { z } from "zod";

import { CalendarConnectResult } from "@/constants/calendar";

export const settingsSearchSchema = z.object({
  calendar: z.enum(CalendarConnectResult).optional().catch(undefined),
  connection: z.uuid().optional().catch(undefined),
});
