export enum CalendarConnectionStatus {
  ACTIVE = "ACTIVE",
  ERROR = "ERROR",
}

export enum CalendarSyncOutcome {
  SYNCED = "SYNCED",
  NEEDS_RECONNECT = "NEEDS_RECONNECT",
  NOT_FOUND = "NOT_FOUND",
  QUEUED = "QUEUED",
}

export enum CalendarConnectResult {
  CONNECTED = "connected",
  DENIED = "denied",
  FAILED = "failed",
}
