import {
  RiCalendarLine,
  RiComputerLine,
  RiMoonLine,
  RiEqualizerLine,
  RiSunLine,
  type RemixiconComponentType,
} from "@remixicon/react";

import { CalendarConnectResult, CalendarSyncOutcome } from "@/constants/calendar";
import { ClockFormat, WeekStart } from "@/constants/preference";
import { ThemeName } from "@/constants/theme";

export type Option<T> = { value: T; label: string };

export enum SettingsSection {
  PREFERENCES = "PREFERENCES",
  INTEGRATIONS = "INTEGRATIONS",
}

export const PLANNER_PATH = "/planner";

export const SETTINGS_PATHS = {
  PREFERENCES: "/settings",
  INTEGRATIONS: "/settings/integrations",
} as const;

export const SETTINGS_SECTION_OPTIONS: (Option<SettingsSection> & {
  icon: RemixiconComponentType;
  to: (typeof SETTINGS_PATHS)[keyof typeof SETTINGS_PATHS];
})[] = [
  {
    value: SettingsSection.PREFERENCES,
    label: "Preferences",
    icon: RiEqualizerLine,
    to: SETTINGS_PATHS.PREFERENCES,
  },
  {
    value: SettingsSection.INTEGRATIONS,
    label: "Integrations",
    icon: RiCalendarLine,
    to: SETTINGS_PATHS.INTEGRATIONS,
  },
];

export const THEME_OPTIONS: (Option<ThemeName> & { icon: RemixiconComponentType })[] = [
  { value: ThemeName.LIGHT, label: "Light", icon: RiSunLine },
  { value: ThemeName.DARK, label: "Dark", icon: RiMoonLine },
  { value: ThemeName.SYSTEM, label: "System", icon: RiComputerLine },
];

export const WEEK_START_OPTIONS: Option<WeekStart>[] = [
  { value: WeekStart.MONDAY, label: "Monday" },
  { value: WeekStart.SUNDAY, label: "Sunday" },
];

export const CLOCK_OPTIONS: Option<ClockFormat>[] = [
  { value: ClockFormat.H24, label: "24-hour" },
  { value: ClockFormat.H12, label: "12-hour" },
];

export const BLOCK_MINUTE_OPTIONS: Option<number>[] = [
  { value: 15, label: "15m" },
  { value: 30, label: "30m" },
  { value: 45, label: "45m" },
  { value: 60, label: "1h" },
  { value: 90, label: "1h 30m" },
];

export const DAY_START_HOURS = [6, 7, 8, 9, 10] as const;

export const SETTINGS_COPY = {
  TITLE: "Settings",
  BACK: "Planner",
  NAV_LABEL: "Settings sections",
  APPEARANCE: "Appearance",
  THEME: "Theme",
  THEME_HINT: "System follows your device.",
  CALENDAR: "Calendar",
  SHADE_WEEKENDS: "Grey out weekends",
  SHADE_WEEKENDS_HINT: "Shade Saturday and Sunday in the calendar.",
  WEEK_START: "Week starts on",
  WEEK_START_HINT: "The first day of the week view.",
  CLOCK: "Clock",
  CLOCK_HINT: "How times are written across the planner.",
  OPENING: "When the planner opens",
  OPENING_HINT: "A link that names a view or layout still wins.",
  VIEW: "Calendar view",
  VIEW_HINT: "Show a day, a week or a whole month.",
  LAYOUT: "Layout",
  LAYOUT_HINT: "Tasks, calendar, or both side by side.",
  TAB: "Task list",
  TAB_HINT: "The tab the task pane starts on.",
  TASKS: "Tasks",
  BLOCK_MINUTES: "Default block length",
  BLOCK_MINUTES_HINT: "Used when a task without a length is put on the calendar.",
  DAY_START: "Calendar starts at",
  DAY_START_HINT: "The hour the calendar scrolls to when it opens.",
} as const;

export const CALENDAR_COPY = {
  TITLE: "Google Calendar",
  HINT: "Switch a calendar off to hide its events from your planner. New events go to the default calendar.",
  EMPTY: "No calendars connected yet.",
  CONNECT: "Connect Google Calendar",
  CONNECT_ANOTHER: "Connect another account",
  SYNC: "Sync now",
  RECONNECT: "Reconnect",
  DISCONNECT: "Disconnect",
  ACTIVE: "Active",
  NEEDS_RECONNECT: "Needs reconnecting",
  NOT_SYNCED: "Not synced yet",
  SYNCED_AGO: "Synced",
  CALENDARS: (count: number) => (count === 1 ? "1 calendar" : `${count} calendars`),
  DISCONNECT_TITLE: "Disconnect this account?",
  DISCONNECT_BODY:
    "Zaped's access is revoked with Google and the synced events are removed from your planner. Your Google Calendar is not changed.",
  CANCEL: "Cancel",
  CONNECT_FAILED: "Couldn't start connecting. Try again.",
  SYNC_FAILED: "Syncing failed. Try again in a moment.",
  DISCONNECT_FAILED: "Couldn't disconnect. Try again.",
  DISCONNECTED: "Calendar disconnected",
  DISCONNECTED_NOT_REVOKED:
    "Disconnected, but Google may still list Zaped. Remove it under Third-party connections in your Google account.",
  SYNCING: "Google Calendar connected, syncing…",
  PRIMARY: "Primary",
  READ_ONLY: "Read-only",
  DEFAULT: "Default",
  SET_DEFAULT: "Set as default",
  SET_DEFAULT_FOR: (name: string) => `Use ${name} for new events`,
  SHOW_CALENDAR: (name: string) => `Show ${name} in the planner`,
  VISIBILITY_FAILED: "Couldn't change which calendars show. Try again.",
  DEFAULT_FAILED: "Couldn't change the default calendar. Try again.",
  DEFAULT_CHANGED: (name: string) => `New events go to ${name}`,
} as const;

export const CALENDAR_CONNECT_TOASTS: Record<
  Exclude<CalendarConnectResult, CalendarConnectResult.CONNECTED>,
  string
> = {
  [CalendarConnectResult.DENIED]:
    "Calendar access wasn't granted. Allow both calendar permissions to connect.",
  [CalendarConnectResult.FAILED]: "Connecting didn't work. Try again.",
};

export const CALENDAR_POLLING = {
  FIRST_SYNC_MS: 3_000,
} as const;

export const CALENDAR_SYNC_TOASTS: Record<
  CalendarSyncOutcome,
  { tone: "success" | "error" | "info"; message: string }
> = {
  [CalendarSyncOutcome.SYNCED]: { tone: "success", message: "Calendars synced" },
  [CalendarSyncOutcome.NEEDS_RECONNECT]: {
    tone: "error",
    message: "Google stopped accepting this connection. Reconnect to keep syncing.",
  },
  [CalendarSyncOutcome.NOT_FOUND]: { tone: "error", message: "This connection no longer exists." },
  [CalendarSyncOutcome.QUEUED]: {
    tone: "info",
    message: "Still syncing in the background. Your calendars will update shortly.",
  },
};
