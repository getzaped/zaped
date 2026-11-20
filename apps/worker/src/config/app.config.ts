import { CALENDAR_CHANNELS, GOOGLE_OAUTH, type ServiceConfig } from "@zaped/api";
import type { DatabaseConfig } from "@zaped/db/config";

import { API_ROUTES, WEB_ROUTES } from "../constants/routes";
import type { CoercedEnvSchema } from "./env";

export type AppConfig = {
  db: DatabaseConfig;
  service: ServiceConfig;
};

export function createAppConfig(env: Readonly<CoercedEnvSchema>): AppConfig {
  return {
    db: { DATABASE_URL: env.DATABASE_URL },
    service: {
      google: {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
        redirectUrl: new URL(
          `${API_ROUTES.OPENAPI}${GOOGLE_OAUTH.CALLBACK_PATH}`,
          env.BETTER_AUTH_URL,
        ).href,
      },
      tokenKey: env.CALENDAR_TOKEN_KEY,
      calendarReturnUrl: new URL(WEB_ROUTES.CALENDAR_RETURN, env.CORS_ORIGIN).href,
      jobs: { systemDatabaseUrl: env.DBOS_SYSTEM_DATABASE_URL },
      calendarWebhookUrl: env.CALENDAR_WEBHOOK_BASE_URL
        ? new URL(
            `${API_ROUTES.OPENAPI}${CALENDAR_CHANNELS.NOTIFICATION_PATH}`,
            env.CALENDAR_WEBHOOK_BASE_URL,
          ).href
        : undefined,
    },
  };
}
