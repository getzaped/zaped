import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import type { Database } from "@zaped/db";
import * as schema from "@zaped/db/schema/auth";
import { betterAuth } from "better-auth";

export { APIError } from "better-auth/api";

export type AuthConfig = {
  NODE_ENV: "development" | "production" | "test";
  BETTER_AUTH_URL: string;
  BETTER_AUTH_SECRET: string;
  CORS_ORIGIN: string;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
};

export type LinkedAccount = {
  id: string;
  userId: string;
  providerId: string;
  scope?: string | null;
  idToken?: string | null;
};

export type AuthHooks = {
  onUserCreated?: (user: { id: string }) => Promise<unknown>;
  onAccountLinked?: (account: LinkedAccount) => Promise<unknown>;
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
      account: {
        create: {
          after: async (account) => {
            await hooks.onAccountLinked?.(account);
          },
        },
        update: {
          after: async (account) => {
            await hooks.onAccountLinked?.(account);
          },
        },
      },
    },
    database: drizzleAdapter(database, {
      provider: "pg",
      schema,
    }),
    trustedOrigins: [env.CORS_ORIGIN, ...desktopOrigins],
    emailAndPassword: { enabled: true },
    socialProviders: {
      google: {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
        accessType: "offline",
        prompt: "select_account",
      },
    },
    account: {
      encryptOAuthTokens: true,
      accountLinking: { allowDifferentEmails: true },
    },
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
  });
}

export type Auth = ReturnType<typeof createAuth>;

export type Session = Auth["$Infer"]["Session"];
