import { GOOGLE_OAUTH, type ServiceConfig } from "@zaped/api";
import type { AuthConfig } from "@zaped/auth";
import type { DatabaseConfig } from "@zaped/db/config";
import type { MailerConfig } from "@zaped/email";

import { API_ROUTES, WEB_ROUTES } from "../constants/routes";
import type { CoercedEnvSchema } from "./env";

export type AppConfig = {
  db: DatabaseConfig;
  auth: AuthConfig;
  service: ServiceConfig;
  email: MailerConfig;
};

export function createAppConfig(env: Readonly<CoercedEnvSchema>): AppConfig {
  return {
    db: { DATABASE_URL: env.DATABASE_URL },
    auth: {
      NODE_ENV: env.NODE_ENV,
      BETTER_AUTH_URL: env.BETTER_AUTH_URL,
      BETTER_AUTH_SECRET: env.BETTER_AUTH_SECRET,
      CORS_ORIGIN: env.CORS_ORIGIN,
      GOOGLE_CLIENT_ID: env.GOOGLE_CLIENT_ID,
      GOOGLE_CLIENT_SECRET: env.GOOGLE_CLIENT_SECRET,
    },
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
      calendarAppReturnUrl: env.CALENDAR_APP_RETURN_URL,
      jobs: { systemDatabaseUrl: env.DBOS_SYSTEM_DATABASE_URL },
    },
    email: { from: env.EMAIL_FROM, region: env.AWS_REGION },
  };
}
