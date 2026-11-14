import { Repository, Service, createRouter } from "@zaped/api";
import { createAuth } from "@zaped/auth";
import { createDb } from "@zaped/db";

import { ENV, desktopOrigins } from "../config/env.server";

// infrastructure
export const db = createDb(ENV);

// layers, in dependency order
const repository = new Repository(db);
const service = new Service(repository);

// auth:generate loads this file
export const auth = createAuth(ENV, db, desktopOrigins, {
  onUserCreated: (user) => service.list.ensureInbox(user.id),
});

export const router = createRouter(service);
