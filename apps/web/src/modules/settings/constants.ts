import {
  RiComputerLine,
  RiMoonLine,
  RiEqualizerLine,
  RiSunLine,
  type RemixiconComponentType,
} from "@remixicon/react";

import { ClockFormat, WeekStart } from "@/constants/preference";
import { ThemeName } from "@/constants/theme";

export type Option<T> = { value: T; label: string };

export enum SettingsSection {
  PREFERENCES = "PREFERENCES",
}

export const PLANNER_PATH = "/planner";

export const SETTINGS_SECTION_OPTIONS: (Option<SettingsSection> & {
  icon: RemixiconComponentType;
})[] = [{ value: SettingsSection.PREFERENCES, label: "Preferences", icon: RiEqualizerLine }];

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
