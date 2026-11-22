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
  GONE = "GONE",
  RATE_LIMITED = "RATE_LIMITED",
  CONFLICT = "CONFLICT",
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
  QUEUED = "QUEUED",
}

export enum CalendarEventSyncOutcome {
  SYNCED = "SYNCED",
  SKIPPED = "SKIPPED",
  NEEDS_RECONNECT = "NEEDS_RECONNECT",
}

export enum CalendarConnectionError {
  UNAUTHORIZED = "UNAUTHORIZED",
  FORBIDDEN = "FORBIDDEN",
}

export enum CalendarNotificationOutcome {
  QUEUED = "QUEUED",
  IGNORED = "IGNORED",
}

export enum CalendarConnectResult {
  CONNECTED = "CONNECTED",
  DENIED = "DENIED",
  FAILED = "FAILED",
}

export enum CalendarConnectClient {
  WEB = "WEB",
  APP = "APP",
}

export const RSVP_RESPONSES = [
  CalendarResponseStatus.ACCEPTED,
  CalendarResponseStatus.TENTATIVE,
  CalendarResponseStatus.DECLINED,
] as const;

export type RsvpResponse = (typeof RSVP_RESPONSES)[number];

export const CALENDAR_EVENTS = {
  MAX_RANGE_DAYS: 62,
  TITLE_MAX: 1024,
  DESCRIPTION_MAX: 8192,
  LOCATION_MAX: 1024,
  WRITABLE_ROLES: [CalendarAccessRole.OWNER, CalendarAccessRole.WRITER],
} as const;

export const CALENDAR_ERRORS = {
  CONNECTION_NOT_FOUND: "Calendar connection not found",
  CALENDAR_NOT_FOUND: "Calendar not found",
  EVENT_NOT_FOUND: "Event not found",
  READ_ONLY: "This calendar is read-only",
  NOT_ORGANIZER: "Only the organiser can change this event",
  NOT_INVITED: "You can only reply to events you're invited to",
  EVENT_CONFLICT: "This event changed in Google Calendar. Your edit wasn't applied.",
  NEEDS_RECONNECT: "Reconnect Google Calendar to make changes",
  GOOGLE_FORBIDDEN: "Google Calendar didn't allow this change",
  GOOGLE_RATE_LIMITED: "Google Calendar is busy. Try again in a moment.",
  RANGE_EMPTY: "The range must end after it starts",
  RANGE_TOO_LONG: "The range is too long",
  APP_RETURN_UNAVAILABLE: "Connecting from the app isn't set up on this server",
} as const;

export const CALENDAR_SYNC = {
  PAST_DAYS: 90,
  FUTURE_DAYS: 365,
  DAY_MS: 86_400_000,
  WAIT_MS: 15_000,
} as const;

export const GOOGLE_CALENDAR = {
  PAGE_SIZE: 250,
  TIMEOUT_MS: 15_000,
  DEFAULT_COLOR: "#039be5",
  RATE_LIMIT_REASONS: ["rateLimitExceeded", "userRateLimitExceeded", "quotaExceeded"],
  SEND_UPDATES: "all",
  IF_MATCH_HEADER: "If-Match",
} as const;

export const CALENDAR_CHANNELS = {
  TYPE: "web_hook",
  TTL_SECONDS: 604_800,
  RENEW_WITHIN_MS: 2 * 86_400_000,
  TOKEN_BYTES: 32,
  SYNC_STATE: "sync",
  NOTIFICATION_PATH: "/integrations/google/notifications",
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
  CALLBACK_PATH: "/integrations/google/callback",
} as const;

export const CALENDAR_CONNECT_RETURN = {
  RESULT_PARAM: "calendar",
  CONNECTION_PARAM: "connection",
  APP_PARAMS: ["state", "code", "error"],
} as const;

export const GOOGLE_OAUTH_ERRORS = {
  NO_CODE_CHALLENGE: "Google did not create a code challenge",
} as const;
