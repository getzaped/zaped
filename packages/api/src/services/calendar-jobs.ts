import { JOBS } from "@zaped/jobs";

export const calendarSyncJob = (connectionId: string) => ({
  workflow: JOBS.WORKFLOWS.CALENDAR_SYNC_CONNECTION,
  queue: JOBS.QUEUES.CALENDAR_SYNC.NAME,
  key: connectionId,
});
