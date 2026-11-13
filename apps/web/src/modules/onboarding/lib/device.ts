import { ClockFormat, WeekStart } from "@/constants/preference";

import { SUNDAY_WEEK_INFO_DAY, TWELVE_HOUR_CYCLES } from "../constants";

export function detectWeekStart() {
  const locale = new Intl.Locale(navigator.language);
  if (typeof locale.getWeekInfo !== "function") return WeekStart.MONDAY;
  return locale.getWeekInfo().firstDay === SUNDAY_WEEK_INFO_DAY
    ? WeekStart.SUNDAY
    : WeekStart.MONDAY;
}

export function detectClock() {
  const cycle = new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hourCycle;
  return cycle && TWELVE_HOUR_CYCLES.has(cycle) ? ClockFormat.H12 : ClockFormat.H24;
}
