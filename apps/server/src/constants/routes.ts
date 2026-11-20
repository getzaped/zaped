import { CALENDAR_CHANNELS } from "@zaped/api";

export const API_ROUTES = {
  RPC: "/rpc",
  OPENAPI: "/api/v1",
} as const;

export const WEB_ROUTES = {
  CALENDAR_RETURN: "/settings/integrations",
} as const;

export const GOOGLE_NOTIFICATIONS_PATH = `${API_ROUTES.OPENAPI}${CALENDAR_CHANNELS.NOTIFICATION_PATH}`;
