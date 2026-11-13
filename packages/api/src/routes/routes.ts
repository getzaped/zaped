import type { RouterClient } from "@orpc/server";

import type { Service } from "../services/service";
import { healthRoutes } from "./health.routes";
import { listRoutes } from "./list.routes";
import { todoRoutes } from "./todo.routes";

/** Builds the oRPC router; each route group gets the service it needs. */
export function createRouter(service: Service) {
  return {
    ...healthRoutes(),
    list: listRoutes(service.list),
    todo: todoRoutes(service.todo),
  };
}

export type AppRouter = ReturnType<typeof createRouter>;
export type AppRouterClient = RouterClient<AppRouter>;
