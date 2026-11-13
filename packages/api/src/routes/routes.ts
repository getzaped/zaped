import type { RouterClient } from "@orpc/server";

import type { Service } from "../services/service";
import { healthRoutes } from "./health.routes";
import { listRoutes } from "./list.routes";
import { preferenceRoutes } from "./preference.routes";
import { progressRoutes } from "./progress.routes";
import { todoRoutes } from "./todo.routes";

/** Builds the oRPC router; each route group gets the service it needs. */
export function createRouter(service: Service) {
  return {
    ...healthRoutes(),
    list: listRoutes(service.list),
    preference: preferenceRoutes(service.preference),
    progress: progressRoutes(service.progress),
    todo: todoRoutes(service.todo),
  };
}

export type AppRouter = ReturnType<typeof createRouter>;
export type AppRouterClient = RouterClient<AppRouter>;
