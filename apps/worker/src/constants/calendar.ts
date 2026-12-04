export const CALENDAR_STEPS = {
  LIST_CONNECTIONS: "list-connections",
  SYNC_CALENDAR_LIST: "sync-calendar-list",
  SYNC_CALENDAR: "sync-calendar",
  FINISH_SYNC: "finish-sync",
  ENSURE_CHANNELS: "ensure-channels",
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
