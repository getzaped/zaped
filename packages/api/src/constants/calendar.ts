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

export enum CalendarEventStatus {
  CONFIRMED = "CONFIRMED",
  TENTATIVE = "TENTATIVE",
}

export enum CalendarResponseStatus {
  NEEDS_ACTION = "NEEDS_ACTION",
  ACCEPTED = "ACCEPTED",
  TENTATIVE = "TENTATIVE",
  DECLINED = "DECLINED",
}

export enum GoogleCalendarErrorReason {
  UNAUTHORIZED = "UNAUTHORIZED",
  FORBIDDEN = "FORBIDDEN",
  NOT_FOUND = "NOT_FOUND",
  SYNC_TOKEN_EXPIRED = "SYNC_TOKEN_EXPIRED",
  RATE_LIMITED = "RATE_LIMITED",
  UNKNOWN = "UNKNOWN",
}

export const GOOGLE_CALENDAR = {
  PAGE_SIZE: 250,
  TIMEOUT_MS: 15_000,
  DEFAULT_COLOR: "#039be5",
  RATE_LIMIT_REASONS: ["rateLimitExceeded", "userRateLimitExceeded", "quotaExceeded"],
} as const;

export const CALENDAR_EVENT = {
  BATCH_SIZE: 500,
} as const;
