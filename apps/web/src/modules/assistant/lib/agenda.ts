import {
  addDays,
  addMinutes,
  differenceInCalendarDays,
  format,
  isValid,
  parse,
  startOfDay,
} from "date-fns";
import { z } from "zod";

import { AGENDA_FORMAT, AGENDA_LIMITS, PRIORITY_NAMES } from "../constants";
import type { CalendarEvent, List, TimedEvent, Todo } from "../types";

const MINUTES_PER_HOUR = 60;

export const toDay = (date: Date) => format(date, AGENDA_FORMAT.DAY);

const toTime = (date: Date) => format(date, AGENDA_FORMAT.TIME);

const toClock = (date: Date) => format(date, AGENDA_FORMAT.CLOCK);

export function parseDay(value: string) {
  const date = parse(value, AGENDA_FORMAT.DAY, new Date());
  return isValid(date) && toDay(date) === value ? startOfDay(date) : null;
}

export const dayField = z.string().transform((value, context) => {
  const day = parseDay(value);
  if (!day) {
    context.addIssue({ code: "custom", message: `${value} is not a YYYY-MM-DD date` });
    return z.NEVER;
  }
  return day;
});

export const agendaArgs = z
  .object({ fromDay: dayField, toDay: dayField })
  .refine(({ fromDay, toDay }) => toDay >= fromDay, { message: "toDay is before fromDay" })
  .refine(
    ({ fromDay, toDay }) => differenceInCalendarDays(toDay, fromDay) < AGENDA_LIMITS.MAX_DAYS,
    { message: `Ask for at most ${AGENDA_LIMITS.MAX_DAYS} days at a time` },
  );

export const openTasksArgs = z.object({ listId: z.string().optional() });

export const freeTimeArgs = z.object({
  day: dayField,
  minMinutes: z
    .number()
    .int()
    .min(AGENDA_LIMITS.MIN_FREE_MINUTES)
    .catch(AGENDA_LIMITS.MIN_FREE_MINUTES),
});

export const durationOf = (todo: Todo) => todo.duration ?? AGENDA_LIMITS.DEFAULT_TASK_MINUTES;

const lastDayOf = (endDate: string) => {
  const end = parseDay(endDate);
  return end ? toDay(addDays(end, -1)) : endDate;
};

export function describeEvent(event: CalendarEvent) {
  const when =
    event.isAllDay || !event.startsAt || !event.endsAt
      ? {
          allDay: true,
          firstDay: event.startDate,
          lastDay: event.endDate && lastDayOf(event.endDate),
        }
      : { start: toTime(event.startsAt), end: toTime(event.endsAt) };
  return {
    id: event.id,
    title: event.title,
    calendar: event.calendarName,
    ...when,
    ...(event.isEditable ? { editable: true } : {}),
    ...(event.canRespond ? { canReply: true } : {}),
    ...(event.attendees.length ? { guests: event.attendees.length } : {}),
    ...(event.location ? { location: event.location } : {}),
    ...(event.isBusy ? {} : { free: true }),
    ...(event.responseStatus ? { response: event.responseStatus.toLowerCase() } : {}),
  };
}

export function describeTask(todo: Todo, listNames: Map<string, string>) {
  return {
    id: todo.id,
    title: todo.text,
    list: listNames.get(todo.listId) ?? null,
    priority: todo.priority ? (PRIORITY_NAMES[todo.priority] ?? null) : null,
    due: todo.dueOn,
    scheduled: todo.scheduledAt ? toTime(todo.scheduledAt) : null,
    minutes: todo.duration,
    done: todo.completed,
  };
}

export const listNamesOf = (lists: List[]) => new Map(lists.map((list) => [list.id, list.name]));

export function tasksBetween(todos: Todo[], from: Date, to: Date) {
  const fromDay = toDay(from);
  const toDayKey = toDay(addDays(to, -1));
  return todos.filter((todo) => {
    if (todo.scheduledAt) return todo.scheduledAt >= from && todo.scheduledAt < to;
    return todo.dueOn !== null && todo.dueOn >= fromDay && todo.dueOn <= toDayKey;
  });
}

export const openTasks = (todos: Todo[], listId?: string) =>
  todos.filter(
    (todo) => !todo.completed && !todo.scheduledAt && (!listId || todo.listId === listId),
  );

type Span = { start: number; end: number };

type ScheduledTodo = Todo & { scheduledAt: Date };

const minutesFrom = (day: Date, date: Date) =>
  Math.round((date.getTime() - day.getTime()) / 60_000);

const roundUp = (minutes: number) =>
  Math.ceil(minutes / AGENDA_LIMITS.ROUND_MINUTES) * AGENDA_LIMITS.ROUND_MINUTES;

export const isTimed = (event: CalendarEvent): event is TimedEvent =>
  !event.isAllDay && event.startsAt !== null && event.endsAt !== null;

export const isScheduled = (todo: Todo): todo is ScheduledTodo => todo.scheduledAt !== null;

function busySpans(day: Date, events: CalendarEvent[], todos: Todo[]): Span[] {
  const eventSpans = events
    .filter(isTimed)
    .filter((event) => event.isBusy)
    .map((event) => ({
      start: minutesFrom(day, event.startsAt),
      end: minutesFrom(day, event.endsAt),
    }));
  const taskSpans = todos
    .filter(isScheduled)
    .filter((todo) => !todo.completed)
    .map((todo) => {
      const start = minutesFrom(day, todo.scheduledAt);
      return { start, end: start + durationOf(todo) };
    });
  return [...eventSpans, ...taskSpans].toSorted((a, b) => a.start - b.start);
}

export function freeTime({
  day,
  minMinutes,
  now,
  dayStartHour,
  events,
  todos,
}: {
  day: Date;
  minMinutes: number;
  now: Date;
  dayStartHour: number;
  events: CalendarEvent[];
  todos: Todo[];
}) {
  const dayEnd = AGENDA_LIMITS.DAY_END_HOUR * MINUTES_PER_HOUR;
  const opens = dayStartHour * MINUTES_PER_HOUR;
  const isToday = toDay(day) === toDay(now);
  let cursor = isToday ? Math.max(opens, roundUp(minutesFrom(day, now))) : opens;
  const gaps: Span[] = [];

  for (const span of busySpans(day, events, todos)) {
    if (span.start > cursor) gaps.push({ start: cursor, end: Math.min(span.start, dayEnd) });
    cursor = Math.max(cursor, span.end);
    if (cursor >= dayEnd) break;
  }
  if (cursor < dayEnd) gaps.push({ start: cursor, end: dayEnd });

  return gaps
    .filter((gap) => gap.end - gap.start >= minMinutes)
    .map((gap) => ({
      start: toClock(addMinutes(day, gap.start)),
      end: toClock(addMinutes(day, gap.end)),
      minutes: gap.end - gap.start,
    }));
}
