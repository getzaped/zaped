import { Repository, Service, createRouter } from "@zaped/api";
import { createAuth } from "@zaped/auth";
import { createDb } from "@zaped/db";

import { ENV, desktopOrigins } from "../config/env.server";
import { INTEGRATION_ROUTES } from "../constants/integrations";

// infrastructure
export const db = createDb(ENV);

// layers, in dependency order
const repository = new Repository(db);
const service = new Service(repository, {
  google: {
    clientId: ENV.GOOGLE_CLIENT_ID,
    clientSecret: ENV.GOOGLE_CLIENT_SECRET,
    redirectUrl: new URL(INTEGRATION_ROUTES.GOOGLE_CALLBACK, ENV.BETTER_AUTH_URL).href,
  },
  tokenKey: ENV.CALENDAR_TOKEN_KEY,
});

// auth:generate loads this file
export const auth = createAuth(ENV, db, desktopOrigins, {
  onUserCreated: (user) => service.list.ensureInbox(user.id),
});

export const router = createRouter(service);
