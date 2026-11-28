import { Repository, Service, createRouter } from "@zaped/api";
import { createAuth } from "@zaped/auth";
import { closeDb, createDb } from "@zaped/db";

import { createAppConfig } from "../config/app.config";
import { ENV, desktopOrigins } from "../config/env.server";

const config = createAppConfig(ENV);

// infrastructure
export const db = createDb(config.db);

// layers, in dependency order
const repository = new Repository(db);
const service = new Service(repository, config.service);

// auth:generate loads this file
export const auth = createAuth(config.auth, db, desktopOrigins, {
  onUserCreated: (user) => service.list.ensureInbox(user.id),
});

export const router = createRouter(service);

export async function shutdown() {
  await service.jobs.close();
  await closeDb(db);
}
