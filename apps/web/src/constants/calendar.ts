export enum CalendarConnectionStatus {
  ACTIVE = "ACTIVE",
  ERROR = "ERROR",
}

export enum CalendarAccessRole {
  OWNER = "OWNER",
  WRITER = "WRITER",
  READER = "READER",
  FREE_BUSY = "FREE_BUSY",
}

export const WRITABLE_CALENDAR_ROLES: ReadonlySet<string> = new Set([
  CalendarAccessRole.OWNER,
  CalendarAccessRole.WRITER,
]);

export enum CalendarResponseStatus {
  NEEDS_ACTION = "NEEDS_ACTION",
  ACCEPTED = "ACCEPTED",
  TENTATIVE = "TENTATIVE",
  DECLINED = "DECLINED",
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
