import { DBOS } from "@dbos-inc/dbos-sdk";
import { initLogger, log } from "evlog";

import { db, service } from "./app/container";
import { ENV } from "./config/env.worker";
import { registerCalendarSyncWorkflows } from "./workflows/calendar-sync.workflow";

initLogger({
  env: { service: "zaped-worker" },
});

DBOS.setConfig({
  name: "zaped-worker",
  systemDatabaseUrl: ENV.DBOS_SYSTEM_DATABASE_URL,
});

const calendarSync = registerCalendarSyncWorkflows(service.calendarSync);

await DBOS.launch();
await DBOS.registerQueue(calendarSync.queue.name, calendarSync.queue.options);
await DBOS.applySchedules(calendarSync.schedules);
log.info("worker", "started");

const shutdown = async (signal: NodeJS.Signals) => {
  await DBOS.shutdown();
  await db.$client.end();
  log.info("worker", "stopped on %s", signal);
  process.exit(0);
};

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
