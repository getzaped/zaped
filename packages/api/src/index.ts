export { Repository } from "./repositories/repository";
export { Service, type ServiceConfig } from "./services/service";
export { type EmailConfig } from "./services/email.service";
export { EmailTransportKind } from "./constants/email";
export {
  CALENDAR_CHANNELS,
  GOOGLE_OAUTH,
  CalendarEventSyncOutcome,
  CalendarSyncMode,
  CalendarSyncOutcome,
} from "./constants/calendar";
export type {
  CalendarEventSyncResult,
  CalendarSyncService,
} from "./services/calendar-sync.service";
export type { CalendarChannelService } from "./services/calendar-channel.service";
export { createRouter, type AppRouter, type AppRouterClient } from "./routes/routes";

export { o, publicProcedure, protectedProcedure } from "./app/procedures";
export type { Context } from "./app/context";
