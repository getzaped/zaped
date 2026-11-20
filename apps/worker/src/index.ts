import { DBOS } from "@dbos-inc/dbos-sdk";
import { initLogger, log } from "evlog";

import { ENV } from "./config/env.worker";

initLogger({
  env: { service: "zaped-worker" },
});

DBOS.setConfig({
  name: "zaped-worker",
  systemDatabaseUrl: ENV.DBOS_SYSTEM_DATABASE_URL,
});

await DBOS.launch();
log.info("worker", "started");

const shutdown = async (signal: NodeJS.Signals) => {
  await DBOS.shutdown();
  log.info("worker", "stopped on %s", signal);
  process.exit(0);
};

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
