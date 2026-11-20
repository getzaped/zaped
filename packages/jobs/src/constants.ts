export const JOBS = {
  APPLICATION: "zaped-worker",
  QUEUES: {
    CALENDAR_SYNC: { NAME: "calendar-sync", WORKER_CONCURRENCY: 5 },
  },
  WORKFLOWS: {
    CALENDAR_SYNC_CONNECTION: "calendar-sync-connection",
    CALENDAR_SWEEP: "calendar-sweep",
    CALENDAR_FULL_SYNC: "calendar-full-sync",
    HISTORY_PRUNE: "workflow-history-prune",
  },
} as const;

export type JobWorkflow = (typeof JOBS.WORKFLOWS)[keyof typeof JOBS.WORKFLOWS];
export type JobQueue = (typeof JOBS.QUEUES)[keyof typeof JOBS.QUEUES]["NAME"];
