import type { ServiceConfig } from "@zaped/api";
import type { AuthConfig } from "@zaped/auth";
import type { DatabaseConfig } from "@zaped/db/config";

import { INTEGRATION_ROUTES } from "../constants/integrations";
import type { CoercedEnvSchema } from "./env";

export type AppConfig = {
  db: DatabaseConfig;
  auth: AuthConfig;
  service: ServiceConfig;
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
        redirectUrl: new URL(INTEGRATION_ROUTES.GOOGLE_CALLBACK, env.BETTER_AUTH_URL).href,
      },
      tokenKey: env.CALENDAR_TOKEN_KEY,
    },
  };
}
