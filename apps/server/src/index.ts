import { serve } from "@hono/node-server";

import { app } from "./app/app";
import { shutdown } from "./app/container";
import { SERVER } from "./constants/server";

const server = serve(
  {
    fetch: app.fetch,
    port: SERVER.PORT,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  },
);

const stop = (signal: NodeJS.Signals) => {
  setTimeout(() => process.exit(1), SERVER.SHUTDOWN_TIMEOUT_MS).unref();
  server.close(async () => {
    await shutdown();
    console.log(`Server stopped on ${signal}`);
    process.exit(0);
  });
};

process.once("SIGINT", stop);
process.once("SIGTERM", stop);
