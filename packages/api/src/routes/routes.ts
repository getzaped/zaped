import type { RouterClient } from "@orpc/server";

import type { Service } from "../services/service";
import { healthRoutes } from "./health.routes";
import { todoRoutes } from "./todo.routes";

/** Builds the oRPC router; each route group gets the service it needs. */
export function createRouter(service: Service) {
  return {
    ...healthRoutes(),
    todo: todoRoutes(service.todo),
  };
}

export type AppRouter = ReturnType<typeof createRouter>;
export type AppRouterClient = RouterClient<AppRouter>;
