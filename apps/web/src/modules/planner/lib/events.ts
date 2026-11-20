import { addDays, max, min, startOfDay } from "date-fns";

import { CalendarResponseStatus } from "@/constants/calendar";

import { CALENDAR_EVENT_COPY, MINUTES_PER_DAY } from "../constants";
import {
  isAllDayEvent,
  isTimedEvent,
  type AllDayCalendarEvent,
  type CalendarEvent,
  type TimedCalendarEvent,
} from "../types";
import { toDayKey } from "./dates";

const MS_PER_MINUTE = 60_000;

export type EventSegment = {
  event: TimedCalendarEvent;
  start: number;
  end: number;
};

export type AllDayChip = {
  event: AllDayCalendarEvent;
  day: number;
  span: number;
};

export const eventTitle = (event: CalendarEvent) => event.title || CALENDAR_EVENT_COPY.NO_TITLE;

export const isDeclined = (event: CalendarEvent) =>
  event.responseStatus === CalendarResponseStatus.DECLINED;

export const eventLayoutId = (event: CalendarEvent) => `event:${event.id}`;

const minutesFrom = (dayStart: Date, instant: Date) =>
  Math.round((instant.getTime() - dayStart.getTime()) / MS_PER_MINUTE);

export function segmentsOn(events: CalendarEvent[], day: Date): EventSegment[] {
  const dayStart = startOfDay(day);
  const dayEnd = addDays(dayStart, 1);
  return events.filter(isTimedEvent).flatMap((event) => {
    if (event.startsAt >= dayEnd || event.endsAt <= dayStart) return [];
    const start = minutesFrom(dayStart, max([event.startsAt, dayStart]));
    const end = Math.min(minutesFrom(dayStart, min([event.endsAt, dayEnd])), MINUTES_PER_DAY);
    return [{ event, start, end }];
  });
}

export function allDayChips(events: CalendarEvent[], days: Date[]): AllDayChip[] {
  return events.filter(isAllDayEvent).flatMap((event) => {
    const covered = days.flatMap((day, index) => (coversDay(event, day) ? [index] : []));
    const [first] = covered;
    if (first === undefined) return [];
    return [{ event, day: first, span: covered.length }];
  });
}

export const coversDay = (event: AllDayCalendarEvent, day: Date) => {
  const key = toDayKey(day);
  return key >= event.startDate && key < event.endDate;
};

export const allDayOn = (events: CalendarEvent[], day: Date) =>
  events.filter(isAllDayEvent).filter((event) => coversDay(event, day));
