import {
  DATE_GROUPS,
  PRIORITY_SORT_LAST,
  TASK_GROUP_LABELS,
  TODAY_GROUPS,
  TaskGroupKey,
  TaskTab,
} from "../constants";
import type { List, TaskView, Todo } from "../types";
import { toDayKey } from "./dates";

export type TaskGroup = {
  id: string;
  label: string;
  tasks: Todo[];
  overdue?: boolean;
  color?: string;
};

function dateGroupOf(todo: Todo, todayKey: string): TaskGroupKey {
  const scheduledKey = todo.scheduledAt ? toDayKey(todo.scheduledAt) : null;
  if (scheduledKey === todayKey || todo.dueOn === todayKey) return TaskGroupKey.TODAY;
  const dayKey = scheduledKey ?? todo.dueOn;
  if (!dayKey) return TaskGroupKey.NO_DATE;
  return dayKey < todayKey ? TaskGroupKey.OVERDUE : TaskGroupKey.UPCOMING;
}

const byPriorityThenAge = (a: Todo, b: Todo) =>
  (a.priority ?? PRIORITY_SORT_LAST) - (b.priority ?? PRIORITY_SORT_LAST) ||
  a.createdAt.getTime() - b.createdAt.getTime();

const nonEmpty = (group: TaskGroup) => group.tasks.length > 0;

function byDate(todos: Todo[], today: Date, keys: TaskGroupKey[]): TaskGroup[] {
  const todayKey = toDayKey(today);
  const grouped = Map.groupBy(todos, (todo) => dateGroupOf(todo, todayKey));
  return keys
    .map((key) => ({
      id: key,
      label: TASK_GROUP_LABELS[key],
      overdue: key === TaskGroupKey.OVERDUE,
      tasks: (grouped.get(key) ?? []).toSorted(byPriorityThenAge),
    }))
    .filter(nonEmpty);
}

function byList(todos: Todo[], lists: List[]): TaskGroup[] {
  const grouped = Map.groupBy(todos, (todo) => todo.listId);
  return lists
    .map((list) => ({
      id: list.id,
      label: list.name,
      color: list.color,
      tasks: (grouped.get(list.id) ?? []).toSorted(byPriorityThenAge),
    }))
    .filter(nonEmpty);
}

export function listIdOfView(view: TaskView, inbox: List | undefined) {
  if (view.tab === TaskTab.LIST) return view.listId;
  if (view.tab === TaskTab.INBOX) return inbox?.id;
  return undefined;
}

export function groupsForView(view: TaskView, todos: Todo[], today: Date, lists: List[]) {
  const inbox = lists.find((list) => list.isInbox);
  switch (view.tab) {
    case TaskTab.TODAY:
      return byDate(todos, today, TODAY_GROUPS);
    case TaskTab.ALL:
      return byList(todos, lists);
    default: {
      const listId = listIdOfView(view, inbox);
      return byDate(
        todos.filter((todo) => todo.listId === listId),
        today,
        DATE_GROUPS,
      );
    }
  }
}

export const countOpen = (tasks: Todo[]) => tasks.filter((todo) => !todo.completed).length;

export const countOpenInGroups = (groups: TaskGroup[]) =>
  groups.reduce((total, group) => total + countOpen(group.tasks), 0);

export const countOpenInList = (todos: Todo[], listId: string) =>
  countOpen(todos.filter((todo) => todo.listId === listId));
