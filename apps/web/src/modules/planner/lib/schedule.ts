import { layoutDay } from "@zaped/ui/components/time-grid";
import { isSameDay } from "date-fns";

import { DEFAULT_DURATION_MINUTES, MIN_DURATION_MINUTES, MINUTES_PER_DAY } from "../constants";
import type { DragTarget } from "../hooks/use-timeblock-dnd";
import type { ScheduledTodo, Todo } from "../types";
import { eventLayoutId, type EventSegment } from "./events";
import { minutesOf } from "./dates";

export const durationOf = (todo: Todo) => todo.duration ?? DEFAULT_DURATION_MINUTES;

export const durationBounds = (todo: ScheduledTodo) => ({
  min: MIN_DURATION_MINUTES,
  max: MINUTES_PER_DAY - minutesOf(todo.scheduledAt),
});

export function findClash(scheduled: ScheduledTodo[], dragged: Todo, target: DragTarget) {
  const end = target.start + target.duration;
  return scheduled.find((todo) => {
    if (todo.id === dragged.id || !isSameDay(todo.scheduledAt, target.day)) return false;
    const start = minutesOf(todo.scheduledAt);
    return start < end && start + durationOf(todo) > target.start;
  });
}

export const spanOf = (todo: ScheduledTodo) => {
  const start = minutesOf(todo.scheduledAt);
  return { start, end: start + durationOf(todo) };
};

export const lanesOf = (todos: ScheduledTodo[], segments: EventSegment[] = []) =>
  layoutDay([
    ...todos.map((todo) => ({ id: todo.id, ...spanOf(todo) })),
    ...segments.map(({ event, start, end }) => ({ id: eventLayoutId(event), start, end })),
  ]);
