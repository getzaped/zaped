import { createAuth } from "@zaped/auth";
import { createDb } from "@zaped/db";

import { ENV, desktopOrigins } from "./env.server";

export const db = createDb(ENV);
export const auth = createAuth(ENV, db, desktopOrigins);
