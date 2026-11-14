import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import { expo } from "@better-auth/expo";
import type { Database } from "@zaped/db";
import * as schema from "@zaped/db/schema/auth";
import { betterAuth } from "better-auth";

export type AuthConfig = {
  NODE_ENV: "development" | "production" | "test";
  BETTER_AUTH_URL: string;
  BETTER_AUTH_SECRET: string;
  CORS_ORIGIN: string;
};

export type AuthHooks = {
  onUserCreated?: (user: { id: string }) => Promise<unknown>;
};

export function createAuth(
  env: AuthConfig,
  database: Database,
  desktopOrigins: readonly string[] = [],
  hooks: AuthHooks = {},
) {
  return betterAuth({
    databaseHooks: {
      user: {
        create: {
          after: async (user) => {
            await hooks.onUserCreated?.(user);
          },
        },
      },
    },
    database: drizzleAdapter(database, {
      provider: "pg",
      schema,
    }),
    trustedOrigins: [
      env.CORS_ORIGIN,
      ...desktopOrigins,
      "zaped://",
      // Expo dev client and Metro; never trusted in production
      ...(env.NODE_ENV === "production" ? [] : ["exp://", "http://localhost:8081"]),
    ],
    emailAndPassword: { enabled: true },
    // built-in limits in every environment: 3 sign-in/sign-up attempts per 10s per IP
    rateLimit: { enabled: true },
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    advanced: {
      database: { generateId: () => crypto.randomUUID() },
      defaultCookieAttributes: {
        sameSite: "none",
        secure: true,
        httpOnly: true,
      },
    },
    plugins: [expo()],
  });
}

export type Session = ReturnType<typeof createAuth>["$Infer"]["Session"];
