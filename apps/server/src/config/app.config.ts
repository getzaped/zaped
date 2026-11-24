import { GOOGLE_OAUTH, type ServiceConfig } from "@zaped/api";
import type { AuthConfig } from "@zaped/auth";
import type { DatabaseConfig } from "@zaped/db/config";
import { EmailProvider, type SenderConfig } from "@zaped/email";
import { resolve } from "node:path";

import { API_ROUTES, WEB_ROUTES } from "../constants/routes";
import { EMAIL_TEMPLATES_DIR } from "../constants/server";
import type { CoercedEnvSchema } from "./env";

const EMAIL_FROM_REQUIRED = "EMAIL_FROM is required when EMAIL_PROVIDER is ses";

export type AppConfig = {
  db: DatabaseConfig;
  auth: AuthConfig;
  service: ServiceConfig;
  email: EmailConfig;
};

export type EmailConfig = {
  sender: SenderConfig;
  templatesDir: string;
  cache: boolean;
};

function senderConfig(env: Readonly<CoercedEnvSchema>): SenderConfig {
  if (env.EMAIL_PROVIDER !== EmailProvider.SES) return { provider: EmailProvider.LOG };
  if (!env.EMAIL_FROM) throw new Error(EMAIL_FROM_REQUIRED);
  return { provider: EmailProvider.SES, from: env.EMAIL_FROM, region: env.AWS_REGION };
}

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
    email: {
      sender: senderConfig(env),
      templatesDir: resolve(EMAIL_TEMPLATES_DIR),
      cache: env.NODE_ENV === "production",
    },
  };
}
