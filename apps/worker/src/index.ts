import { DBOS } from "@dbos-inc/dbos-sdk";
import { closeDb } from "@zaped/db";
import { JOBS } from "@zaped/jobs";
import { initLogger, log } from "evlog";

import { db, service } from "./app/container";
import { ENV } from "./config/env.worker";
import { registerCalendarSyncWorkflows } from "./workflows/calendar-sync.workflow";
import { registerHistoryWorkflows } from "./workflows/history.workflow";

initLogger({
  env: { service: "zaped-worker" },
});

DBOS.setConfig({
  name: JOBS.APPLICATION,
  systemDatabaseUrl: ENV.DBOS_SYSTEM_DATABASE_URL,
});

const calendarSync = registerCalendarSyncWorkflows(service.calendarSync, service.calendarChannel);
const history = registerHistoryWorkflows();

await DBOS.launch();
await DBOS.registerQueue(calendarSync.queue.name, calendarSync.queue.options);
await DBOS.applySchedules([...calendarSync.schedules, ...history.schedules]);
log.info("worker", "started");

const shutdown = async (signal: NodeJS.Signals) => {
  await DBOS.shutdown();
  await closeDb(db);
  log.info("worker", "stopped on %s", signal);
  process.exit(0);
};

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
