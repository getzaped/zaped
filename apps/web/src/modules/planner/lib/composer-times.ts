import {
  addDays,
  addMinutes,
  differenceInCalendarDays,
  differenceInMinutes,
  endOfDay,
  format,
  isValid,
  parse,
  parseISO,
  subDays,
} from "date-fns";

import { MINUTES_PER_HOUR } from "../constants";
import { atMinutes, toDayKey } from "./dates";

const TIME_FORMAT = "HH:mm";
const DATE_TIME_FORMAT = "yyyy-MM-dd HH:mm";

export type ComposerTimes = {
  isAllDay: boolean;
  date: string;
  startTime: string;
  endTime: string;
  endDate: string;
};

export type EventTimesInput =
  | { startsAt: Date; endsAt: Date; timeZone: string }
  | { startDate: string; endDate: string };

export const localTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

const toTime = (date: Date) => format(date, TIME_FORMAT);

const atTime = (date: string, time: string) =>
  parse(`${date} ${time}`, DATE_TIME_FORMAT, new Date());

export function timedComposerTimes(startsAt: Date, endsAt: Date): ComposerTimes {
  return {
    isAllDay: false,
    date: toDayKey(startsAt),
    startTime: toTime(startsAt),
    endTime: toTime(endsAt),
    endDate: toDayKey(startsAt),
  };
}

export function allDayComposerTimes(
  startDate: string,
  endDate: string,
  defaults: { dayStartHour: number; blockMinutes: number },
): ComposerTimes {
  const startsAt = atMinutes(parseISO(startDate), defaults.dayStartHour * MINUTES_PER_HOUR);
  return {
    isAllDay: true,
    date: startDate,
    startTime: toTime(startsAt),
    endTime: toTime(addMinutes(startsAt, defaults.blockMinutes)),
    endDate: toDayKey(subDays(parseISO(endDate), 1)),
  };
}

export function withStartTime(times: ComposerTimes, startTime: string): ComposerTimes {
  const start = atTime(times.date, times.startTime);
  const end = atTime(times.date, times.endTime);
  const next = atTime(times.date, startTime);
  if (!isValid(next)) return { ...times, startTime };
  const length = isValid(start) && isValid(end) ? differenceInMinutes(end, start) : 0;
  const nextEnd = addMinutes(next, Math.max(length, 0));
  const lastMinute = endOfDay(next);
  return { ...times, startTime, endTime: toTime(nextEnd > lastMinute ? lastMinute : nextEnd) };
}

export function withDate(times: ComposerTimes, date: string): ComposerTimes {
  const span = Math.max(0, differenceInCalendarDays(parseISO(times.endDate), parseISO(times.date)));
  const next = parseISO(date);
  return { ...times, date, endDate: isValid(next) ? toDayKey(addDays(next, span)) : times.endDate };
}

export function eventTimesOf(times: ComposerTimes, timeZone: string): EventTimesInput | null {
  if (times.isAllDay) {
    const first = parseISO(times.date);
    const last = parseISO(times.endDate);
    if (!isValid(first) || !isValid(last) || last < first) return null;
    return { startDate: times.date, endDate: toDayKey(addDays(last, 1)) };
  }
  const startsAt = atTime(times.date, times.startTime);
  const endsAt = atTime(times.date, times.endTime);
  if (!isValid(startsAt) || !isValid(endsAt) || endsAt <= startsAt) return null;
  return { startsAt, endsAt, timeZone };
}

export const sameTimes = (a: ComposerTimes, b: ComposerTimes) =>
  a.isAllDay === b.isAllDay &&
  a.date === b.date &&
  (a.isAllDay ? a.endDate === b.endDate : a.startTime === b.startTime && a.endTime === b.endTime);
