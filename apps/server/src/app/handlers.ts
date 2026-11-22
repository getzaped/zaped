import { OpenAPIHandler } from "@orpc/openapi/fetch";
import { OpenAPIReferencePlugin } from "@orpc/openapi/plugins";
import { ORPCError, onError } from "@orpc/server";
import { RPCHandler } from "@orpc/server/fetch";
import { ZodToJsonSchemaConverter } from "@orpc/zod/zod4";
import { useLogger } from "evlog/hono";

import { ENV } from "../config/env.server";
import { API_ROUTES } from "../constants/routes";
import { API_SPEC } from "../constants/server";
import { router } from "./container";

/** Records procedure errors on the request's log event: 4xx as warn, anything else as error. */
function logError(error: unknown) {
  const log = useLogger();
  if (error instanceof ORPCError && error.status < 500) {
    log.warn(error.message, { error: { code: error.code, message: error.message } });
  } else {
    log.error(error instanceof Error ? error : String(error));
  }
}

export const apiHandler = new OpenAPIHandler(router, {
  plugins: [
    new OpenAPIReferencePlugin({
      schemaConverters: [new ZodToJsonSchemaConverter()],
      specGenerateOptions: {
        info: { title: API_SPEC.TITLE, version: API_SPEC.VERSION },
        servers: [{ url: new URL(API_ROUTES.OPENAPI, ENV.BETTER_AUTH_URL).href }],
        components: {
          securitySchemes: { [API_SPEC.BEARER_SCHEME]: { type: "http", scheme: "bearer" } },
        },
        security: [{ [API_SPEC.BEARER_SCHEME]: [] }],
      },
    }),
  ],
  interceptors: [onError(logError)],
});

export const rpcHandler = new RPCHandler(router, {
  interceptors: [onError(logError)],
});
