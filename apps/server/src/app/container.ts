import { Repository, Service, createRouter } from "@zaped/api";
import { createAuth } from "@zaped/auth";
import { createDb } from "@zaped/db";

import { ENV, desktopOrigins } from "../config/env.server";

// infrastructure
export const db = createDb(ENV);
export const auth = createAuth(ENV, db, desktopOrigins); // auth:generate loads this file

// layers, in dependency order
const repository = new Repository(db);
const service = new Service(repository);

export const router = createRouter(service);
