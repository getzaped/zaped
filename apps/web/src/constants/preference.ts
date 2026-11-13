import { ThemeName } from "./theme";

export enum ClockFormat {
  H24 = "24h",
  H12 = "12h",
}

export enum WeekStart {
  SUNDAY = 0,
  MONDAY = 1,
}

export const PREFERENCE_DEFAULTS = {
  THEME: ThemeName.SYSTEM,
  WEEK_STARTS_ON: WeekStart.MONDAY,
  CLOCK_FORMAT: ClockFormat.H24,
  SHADE_WEEKENDS: true,
  DEFAULT_VIEW: "week",
  DEFAULT_LAYOUT: "split",
  DEFAULT_TAB: "today",
  BLOCK_MINUTES: 30,
  DAY_START_HOUR: 8,
} as const;

export const PREFERENCE_SYNC = {
  STORE_KEY: "zaped-preferences",
  DELAY_MS: 1000,
  RETRY_DELAY_MS: 15_000,
} as const;
