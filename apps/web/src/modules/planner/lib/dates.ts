import {
  addDays,
  addMinutes,
  differenceInCalendarDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";

import { ClockFormat, type WeekStart } from "@/constants/preference";

import { DAYS_PER_WEEK, MINUTES_PER_HOUR, PlannerView, RELATIVE_DAY_LABELS } from "../constants";

const CLOCK_PATTERN: Record<ClockFormat, string> = {
  [ClockFormat.H24]: "HH:mm",
  [ClockFormat.H12]: "h:mm a",
};

const HOUR_PATTERN: Record<ClockFormat, string> = {
  [ClockFormat.H24]: "HH:00",
  [ClockFormat.H12]: "h a",
};

const FORMAT = {
  DAY_KEY: "yyyy-MM-dd",
  WEEKDAY: "EEE",
  SHORT_DATE: "d MMM",
  DAY_OF_MONTH: "d",
  TIMEZONE: "O",
} as const;

const GMT_PREFIX = "GMT";

export const toDayKey = (date: Date) => format(date, FORMAT.DAY_KEY);

export const fromDayKey = (key: string) => parseISO(key);

export const minutesOf = (date: Date) => date.getHours() * MINUTES_PER_HOUR + date.getMinutes();

export const formatClock = (date: Date, clock: ClockFormat) => format(date, CLOCK_PATTERN[clock]);

export const formatHour = (hour: number, clock: ClockFormat) =>
  format(new Date(2000, 0, 1, hour), HOUR_PATTERN[clock]);

export const formatWeekday = (date: Date) => format(date, FORMAT.WEEKDAY);

export const formatDayOfMonth = (date: Date) => format(date, FORMAT.DAY_OF_MONTH);

export const atMinutes = (day: Date, minutes: number) => addMinutes(startOfDay(day), minutes);

export const monthDays = (date: Date, weekStartsOn: WeekStart) =>
  eachDayOfInterval({
    start: startOfWeek(startOfMonth(date), { weekStartsOn }),
    end: endOfWeek(endOfMonth(date), { weekStartsOn }),
  });

export function visibleDays(date: Date, view: PlannerView, weekStartsOn: WeekStart) {
  if (view === PlannerView.DAY) return [startOfDay(date)];
  if (view === PlannerView.MONTH) return monthDays(date, weekStartsOn);
  const start = startOfWeek(date, { weekStartsOn });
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

export function formatSchedule(start: Date, today: Date, clock: ClockFormat) {
  const time = formatClock(start, clock);
  return isSameDay(start, today) ? time : `${formatWeekday(start)} ${time}`;
}

export function formatTimezone(date: Date) {
  return format(date, FORMAT.TIMEZONE).replace(GMT_PREFIX, "");
}
