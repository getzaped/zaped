export enum ThemePreference {
  LIGHT = "light",
  DARK = "dark",
  SYSTEM = "system",
}

export enum ClockFormat {
  H24 = "24h",
  H12 = "12h",
}

export enum WeekStart {
  SUNDAY = 0,
  MONDAY = 1,
}

export enum PreferredView {
  DAY = "day",
  WEEK = "week",
  MONTH = "month",
}

export enum PreferredLayout {
  TASKS = "tasks",
  SPLIT = "split",
  CALENDAR = "calendar",
}

export enum PreferredTab {
  INBOX = "inbox",
  TODAY = "today",
  ALL = "all",
}

export const BLOCK_MINUTES = { MIN: 15, MAX: 240, STEP: 15 } as const;

export const DAY_START_HOUR = { MIN: 0, MAX: 12 } as const;
