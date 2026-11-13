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
  INBOX = "INBOX",
  TODAY = "TODAY",
  ALL = "ALL",
}

export enum TaskGroupKey {
  OVERDUE = "OVERDUE",
  TODAY = "TODAY",
  UPCOMING = "UPCOMING",
  NO_DATE = "NO_DATE",
}

export enum DueShortcut {
  TODAY = "TODAY",
  TOMORROW = "TOMORROW",
}

export enum DragKind {
  SCHEDULE = "SCHEDULE",
  MOVE = "MOVE",
  RESIZE = "RESIZE",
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

export const MIN_DURATION_MINUTES = 15;

export const SNAP_MINUTES = 15;

export const MINUTES_PER_HOUR = 60;

export const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;

export const DRAG_THRESHOLD_PX = 4;

export const CHIP_OFFSET_PX = { X: 12, Y: 8 } as const;

export const DND_ID_PREFIX = {
  TASK: "task",
  BLOCK: "block",
  RESIZE: "resize",
} as const;

export const DRAG_ANNOUNCEMENTS = {
  INSTRUCTIONS:
    "Press space to pick up a task. Use the arrow keys to move it between days and times, space or enter to drop it, and escape to cancel.",
  PICKED_UP: (title: string) => `Picked up ${title}.`,
  OVER: (title: string, slot: string) => `${title} is over ${slot}.`,
  OUTSIDE: (title: string) => `${title} is outside the calendar.`,
  DROPPED: (title: string, slot: string) => `${title} scheduled for ${slot}.`,
  NOT_DROPPED: (title: string) => `${title} was not scheduled.`,
  CANCELLED: (title: string) => `Cancelled moving ${title}.`,
} as const;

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
  QUICK_ADD_PLACEHOLDER: "Add a task",
  QUICK_ADD_LABEL: "New task",
  QUICK_ADD_SHORTCUT: "N",
  EMPTY_TITLE: "Nothing here",
  EMPTY_DESCRIPTION: "Add a task above.",
} as const;

export const TASK_ROW_COPY = {
  COMPLETE: "Complete",
} as const;

export const TASK_MENU_COPY = {
  MORE: "More for",
  REMOVE_DATE: "Remove date",
  PRIORITY: "Priority",
  DELETE: "Delete",
} as const;

export const TASK_CARD_COPY = {
  DELETE: "Delete",
  CLOSE: "Close",
  UNSCHEDULE: "Unschedule",
  MARK_DONE: "Mark done",
  MARK_NOT_DONE: "Mark not done",
} as const;
