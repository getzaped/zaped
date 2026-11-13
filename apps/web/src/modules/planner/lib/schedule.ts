import { isSameDay } from "date-fns";

import { DEFAULT_DURATION_MINUTES } from "../constants";
import type { DragTarget } from "../hooks/use-timeblock-dnd";
import type { ScheduledTodo, Todo } from "../types";
import { minutesOf } from "./dates";

export const durationOf = (todo: Todo) => todo.duration ?? DEFAULT_DURATION_MINUTES;

export function findClash(scheduled: ScheduledTodo[], dragged: Todo, target: DragTarget) {
  const end = target.start + target.duration;
  return scheduled.find((todo) => {
    if (todo.id === dragged.id || !isSameDay(todo.scheduledAt, target.day)) return false;
    const start = minutesOf(todo.scheduledAt);
    return start < end && start + durationOf(todo) > target.start;
  });
}
