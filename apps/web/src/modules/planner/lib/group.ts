import {
  PRIORITY_SORT_LAST,
  TAB_GROUPS,
  TASK_GROUP_LABELS,
  TaskGroupKey,
  type TaskTab,
} from "../constants";
import type { Todo } from "../types";
import { toDayKey } from "./dates";

export type TaskGroup = { key: TaskGroupKey; label: string; tasks: Todo[] };

function groupOf(todo: Todo, todayKey: string): TaskGroupKey {
  const scheduledKey = todo.scheduledAt ? toDayKey(todo.scheduledAt) : null;
  if (scheduledKey === todayKey || todo.dueOn === todayKey) return TaskGroupKey.TODAY;
  const dayKey = scheduledKey ?? todo.dueOn;
  if (!dayKey) return TaskGroupKey.NO_DATE;
  return dayKey < todayKey ? TaskGroupKey.OVERDUE : TaskGroupKey.UPCOMING;
}

const byPriorityThenAge = (a: Todo, b: Todo) =>
  (a.priority ?? PRIORITY_SORT_LAST) - (b.priority ?? PRIORITY_SORT_LAST) ||
  a.createdAt.getTime() - b.createdAt.getTime();

export function groupTodos(todos: Todo[], today: Date) {
  const todayKey = toDayKey(today);
  const byGroup = Map.groupBy(todos, (todo) => groupOf(todo, todayKey));

  return (tab: TaskTab): TaskGroup[] =>
    TAB_GROUPS[tab]
      .map((key) => ({
        key,
        label: TASK_GROUP_LABELS[key],
        tasks: (byGroup.get(key) ?? []).toSorted(byPriorityThenAge),
      }))
      .filter((group) => group.tasks.length > 0);
}

export const countOpen = (tasks: Todo[]) => tasks.filter((todo) => !todo.completed).length;

export const countOpenInGroups = (groups: TaskGroup[]) =>
  groups.reduce((total, group) => total + countOpen(group.tasks), 0);
