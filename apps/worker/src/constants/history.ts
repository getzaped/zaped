export const WORKFLOW_HISTORY = {
  RETENTION_DAYS: 7,
  DAY_MS: 86_400_000,
  BATCH_SIZE: 500,
  FINISHED_STATUSES: ["SUCCESS", "ERROR", "CANCELLED"],
  WORKFLOW: "workflow-history-prune",
  SCHEDULE: { NAME: "workflow-history-prune", CRON: "30 3 * * *", TIMEZONE: "UTC" },
} as const;
