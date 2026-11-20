import { Repository, Service } from "@zaped/api";
import { createDb } from "@zaped/db";

import { createAppConfig } from "../config/app.config";
import { ENV } from "../config/env.worker";

const config = createAppConfig(ENV);

export const db = createDb(config.db);

const repository = new Repository(db);
export const service = new Service(repository, config.service);
