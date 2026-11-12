import { OpenAPIHandler } from "@orpc/openapi/fetch";
import { OpenAPIReferencePlugin } from "@orpc/openapi/plugins";
import { ORPCError, onError } from "@orpc/server";
import { RPCHandler } from "@orpc/server/fetch";
import { ZodToJsonSchemaConverter } from "@orpc/zod/zod4";
import { useLogger } from "evlog/hono";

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
    }),
  ],
  interceptors: [onError(logError)],
});

export const rpcHandler = new RPCHandler(router, {
  interceptors: [onError(logError)],
});
