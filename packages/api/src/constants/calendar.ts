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

export enum CalendarSyncMode {
  INCREMENTAL = "INCREMENTAL",
  FULL = "FULL",
}

export enum CalendarSyncOutcome {
  SYNCED = "SYNCED",
  NEEDS_RECONNECT = "NEEDS_RECONNECT",
  NOT_FOUND = "NOT_FOUND",
}

export enum CalendarEventSyncOutcome {
  SYNCED = "SYNCED",
  SKIPPED = "SKIPPED",
}

export enum CalendarConnectionError {
  TOKEN_UNAVAILABLE = "TOKEN_UNAVAILABLE",
  UNAUTHORIZED = "UNAUTHORIZED",
  FORBIDDEN = "FORBIDDEN",
}

export const CALENDAR_SYNC = {
  PAST_DAYS: 90,
  FUTURE_DAYS: 365,
  DAY_MS: 86_400_000,
} as const;

export const GOOGLE_CALENDAR = {
  PAGE_SIZE: 250,
  TIMEOUT_MS: 15_000,
  DEFAULT_COLOR: "#039be5",
  RATE_LIMIT_REASONS: ["rateLimitExceeded", "userRateLimitExceeded", "quotaExceeded"],
} as const;

export const GOOGLE_OAUTH = {
  SCOPES: [
    "openid",
    "email",
    "https://www.googleapis.com/auth/calendar.events",
    "https://www.googleapis.com/auth/calendar.calendarlist.readonly",
  ],
  CALENDAR_SCOPES: [
    "https://www.googleapis.com/auth/calendar.events",
    "https://www.googleapis.com/auth/calendar.calendarlist.readonly",
  ],
  STATE_TTL_MS: 600_000,
  INVALID_GRANT: "invalid_grant",
} as const;

export const GOOGLE_OAUTH_ERRORS = {
  NO_CODE_CHALLENGE: "Google did not create a code challenge",
} as const;
