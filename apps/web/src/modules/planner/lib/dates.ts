import {
  addDays,
  addMinutes,
  differenceInCalendarDays,
  format,
  isSameDay,
  parseISO,
  startOfDay,
  startOfWeek,
} from "date-fns";

import {
  DAYS_PER_WEEK,
  MINUTES_PER_HOUR,
  PlannerView,
  RELATIVE_DAY_LABELS,
  WEEK_STARTS_ON,
} from "../constants";

const FORMAT = {
  DAY_KEY: "yyyy-MM-dd",
  CLOCK: "HH:mm",
  WEEKDAY: "EEE",
  SHORT_DATE: "d MMM",
  DAY_OF_MONTH: "d",
  TIMEZONE: "O",
} as const;

const GMT_PREFIX = "GMT";

export const toDayKey = (date: Date) => format(date, FORMAT.DAY_KEY);

export const fromDayKey = (key: string) => parseISO(key);

export const minutesOf = (date: Date) => date.getHours() * MINUTES_PER_HOUR + date.getMinutes();

export const formatClock = (date: Date) => format(date, FORMAT.CLOCK);

export const formatWeekday = (date: Date) => format(date, FORMAT.WEEKDAY);

export const formatDayOfMonth = (date: Date) => format(date, FORMAT.DAY_OF_MONTH);

export const atMinutes = (day: Date, minutes: number) => addMinutes(startOfDay(day), minutes);

export function visibleDays(date: Date, view: PlannerView) {
  if (view === PlannerView.DAY) return [startOfDay(date)];
  const start = startOfWeek(date, { weekStartsOn: WEEK_STARTS_ON });
  return Array.from({ length: DAYS_PER_WEEK }, (_, i) => addDays(start, i));
}

export function formatRelativeDay(date: Date, today: Date) {
  const diff = differenceInCalendarDays(date, today);
  const relative = RELATIVE_DAY_LABELS[diff];
  if (relative) return relative;
  if (diff > 1 && diff < DAYS_PER_WEEK) return formatWeekday(date);
  return format(date, FORMAT.SHORT_DATE);
}

export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  const rest = minutes % MINUTES_PER_HOUR;
  if (!hours) return `${rest}m`;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

export function formatSchedule(start: Date, today: Date) {
  const time = formatClock(start);
  return isSameDay(start, today) ? time : `${formatWeekday(start)} ${time}`;
}

export function formatTimezone(date: Date) {
  return format(date, FORMAT.TIMEZONE).replace(GMT_PREFIX, "");
}
