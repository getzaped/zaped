export const CALENDAR_SYNC_QUEUE = {
  NAME: "calendar-sync",
  WORKER_CONCURRENCY: 5,
} as const;

export const CALENDAR_WORKFLOWS = {
  SYNC_CONNECTION: "calendar-sync-connection",
  SWEEP: "calendar-sweep",
  FULL_SYNC: "calendar-full-sync",
} as const;

export const CALENDAR_STEPS = {
  LIST_CONNECTIONS: "list-connections",
  SYNC_CALENDAR_LIST: "sync-calendar-list",
  SYNC_CALENDAR: "sync-calendar",
  FINISH_SYNC: "finish-sync",
} as const;

export const CALENDAR_SCHEDULES = {
  TIMEZONE: "UTC",
  SWEEP: { NAME: "calendar-sweep", CRON: "*/5 * * * *" },
  FULL_SYNC: { NAME: "calendar-full-sync", CRON: "2 3 * * *" },
} as const;

export const CALENDAR_STEP_RETRY = {
  retriesAllowed: true,
  maxAttempts: 3,
  intervalSeconds: 2,
  backoffRate: 2,
} as const;
