export enum NoticeId {
  UPDATE = "notice-update",
  NO_CALENDAR = "notice-no-calendar",
}

export const syncPausedNoticeId = (connectionId: string) => `notice-sync-paused-${connectionId}`;

export const NOTICE_DISMISSED_PREFIX = "zaped:notice-dismissed:";

export const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000;

export const NOTICE_LOGO_SRC = "/logo.png";

export const NOTICE_COPY = {
  UPDATE_TITLE: "A new version is ready",
  UPDATE_BODY: "Reload to get the latest zaped. It only takes a second.",
  UPDATE_ACTION: "Reload now",
  NO_CALENDAR_TITLE: "No calendar connected",
  NO_CALENDAR_BODY: "Connect your calendar to sync your schedule automatically.",
  NO_CALENDAR_ACTION: "Go to Integrations",
  SYNC_PAUSED_TITLE: "Calendar sync paused",
  SYNC_PAUSED_BODY: (email: string) =>
    `Google Calendar needs you to sign in again as ${email} to keep events up to date.`,
  SYNC_PAUSED_ACTION: "Reconnect",
  SYNC_PAUSED_BOARD: ["SYNC", "!"],
  CONNECT_FAILED: "Couldn't start the Google sign-in. Try again.",
} as const;
