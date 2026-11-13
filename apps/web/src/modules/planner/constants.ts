import {
  RiCalendarLine,
  RiInbox2Line,
  RiListCheck3,
  RiSunLine,
  type RemixiconComponentType,
} from "@remixicon/react";
import type { EventColor } from "@zaped/ui/components/event-block";
import { TodoPriority } from "@/constants/todo";

export enum PlannerView {
  DAY = "day",
  WEEK = "week",
}

export enum TaskTab {
  INBOX = "inbox",
  TODAY = "today",
  ALL = "all",
}

export enum TaskGroupKey {
  OVERDUE = "overdue",
  TODAY = "today",
  UPCOMING = "upcoming",
  NO_DATE = "no-date",
}

export enum DueShortcut {
  TODAY = "today",
  TOMORROW = "tomorrow",
}

export type Option<T> = { value: T; label: string };

export type IconOption<T> = Option<T> & { icon: RemixiconComponentType };

export const WEEK_STARTS_ON = 1;

export const WEEK_BADGE_PREFIX = "W";

export const DAYS_PER_WEEK = 7;

export const NOW_TICK_MS = 30_000;

export const HOUR_HEIGHT_PX = 48;

export const SCROLL_TO_HOUR = 8;

export const SCROLL_TOP_OFFSET_PX = 16;

export const DEFAULT_DURATION_MINUTES = 30;

export const SHORT_BLOCK_MAX_MINUTES = 30;

export const TASK_BLOCK_COLOR: EventColor = "blue";

export const PRIORITY_SORT_LAST = Number.MAX_SAFE_INTEGER;

export const PLANNER_VIEW_OPTIONS: Option<PlannerView>[] = [
  { value: PlannerView.DAY, label: "Day" },
  { value: PlannerView.WEEK, label: "Week" },
];

export const TASK_TAB_OPTIONS: IconOption<TaskTab>[] = [
  { value: TaskTab.INBOX, label: "Inbox", icon: RiInbox2Line },
  { value: TaskTab.TODAY, label: "Today", icon: RiSunLine },
  { value: TaskTab.ALL, label: "All", icon: RiListCheck3 },
];

export const TASK_GROUP_LABELS: Record<TaskGroupKey, string> = {
  [TaskGroupKey.OVERDUE]: "Overdue",
  [TaskGroupKey.TODAY]: "Today",
  [TaskGroupKey.UPCOMING]: "Upcoming",
  [TaskGroupKey.NO_DATE]: "No date",
};

export const TAB_GROUPS: Record<TaskTab, TaskGroupKey[]> = {
  [TaskTab.INBOX]: [TaskGroupKey.NO_DATE],
  [TaskTab.TODAY]: [TaskGroupKey.OVERDUE, TaskGroupKey.TODAY],
  [TaskTab.ALL]: [
    TaskGroupKey.OVERDUE,
    TaskGroupKey.TODAY,
    TaskGroupKey.UPCOMING,
    TaskGroupKey.NO_DATE,
  ],
};

export const DUE_SHORTCUT_OPTIONS: (IconOption<DueShortcut> & { offsetDays: number })[] = [
  { value: DueShortcut.TODAY, label: "Today", icon: RiSunLine, offsetDays: 0 },
  { value: DueShortcut.TOMORROW, label: "Tomorrow", icon: RiCalendarLine, offsetDays: 1 },
];

export const PRIORITY_OPTIONS: Option<TodoPriority>[] = [
  { value: TodoPriority.HIGH, label: "P1" },
  { value: TodoPriority.MEDIUM, label: "P2" },
  { value: TodoPriority.LOW, label: "P3" },
];

export const NO_PRIORITY_OPTION: Option<null> = { value: null, label: "None" };

export const RELATIVE_DAY_LABELS: Record<number, string> = {
  [-1]: "Yesterday",
  0: "Today",
  1: "Tomorrow",
};

export const TASK_PANE_COPY = {
  quickAddPlaceholder: "Add a task",
  quickAddLabel: "New task",
  quickAddShortcut: "N",
  emptyTitle: "Nothing here",
  emptyDescription: "Add a task above.",
} as const;

export const TASK_ROW_COPY = {
  complete: "Complete",
} as const;

export const TASK_MENU_COPY = {
  more: "More for",
  removeDate: "Remove date",
  priority: "Priority",
  delete: "Delete",
} as const;

export const TASK_CARD_COPY = {
  delete: "Delete",
  close: "Close",
  unschedule: "Unschedule",
  markDone: "Mark done",
  markNotDone: "Mark not done",
} as const;
