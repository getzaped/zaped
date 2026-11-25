import {
  RiAddLine,
  RiCalendar2Line,
  RiContrast2Line,
  RiCalendarLine,
  RiInbox2Line,
  RiLayoutLeft2Line,
  RiListCheck3,
  RiSettings3Line,
  RiSparkling2Line,
  RiSunLine,
  type RemixiconComponentType,
} from "@remixicon/react";
import { ClockFormat, WeekStart } from "@/constants/preference";
import { TodoPriority } from "@/constants/todo";

export enum PlannerView {
  DAY = "day",
  WEEK = "week",
  MONTH = "month",
}

export enum TaskTab {
  INBOX = "inbox",
  TODAY = "today",
  ALL = "all",
  LIST = "list",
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
  EVENT_MOVE = "EVENT_MOVE",
  EVENT_RESIZE = "EVENT_RESIZE",
}

export enum DropZone {
  COLUMN = "COLUMN",
  DAY = "DAY",
}

export enum PlannerLayout {
  TASKS = "tasks",
  SPLIT = "split",
  CALENDAR = "calendar",
}

export enum Shortcut {
  NEW_TASK = "NEW_TASK",
  LAYOUT_TASKS = "LAYOUT_TASKS",
  LAYOUT_SPLIT = "LAYOUT_SPLIT",
  LAYOUT_CALENDAR = "LAYOUT_CALENDAR",
  TOGGLE_THEME = "TOGGLE_THEME",
  GO_TODAY = "GO_TODAY",
  SEARCH = "SEARCH",
  OPEN_SETTINGS = "OPEN_SETTINGS",
  VIEW_DAY = "VIEW_DAY",
  VIEW_WEEK = "VIEW_WEEK",
  VIEW_MONTH = "VIEW_MONTH",
  ASK = "ASK",
}

export const SETTINGS_PATH = "/settings";

export const INTEGRATIONS_PATH = "/settings/integrations";

export type Option<T> = { value: T; label: string };

export type IconOption<T> = Option<T> & { icon: RemixiconComponentType };

export const WEEK_BADGE_PREFIX = "W";

export const WEEK_FIRST_CONTAINS_DATE: Record<WeekStart, 1 | 4> = {
  [WeekStart.SUNDAY]: 1,
  [WeekStart.MONDAY]: 4,
};

export const DAYS_PER_WEEK = 7;

export const NOW_TICK_MS = 30_000;

export const HOUR_HEIGHT_PX = 48;

export const GUTTER_BY_CLOCK: Record<ClockFormat, string> = {
  [ClockFormat.H12]: "[--gutter:72px]",
  [ClockFormat.H24]: "[--gutter:56px]",
};

export const SCROLL_TOP_OFFSET_PX = 16;

export const DEFAULT_DURATION_MINUTES = 30;

export const MIN_DURATION_MINUTES = 15;

export const SNAP_MINUTES = 15;

export const MINUTES_PER_HOUR = 60;

export const HOURS_PER_DAY = 24;

export const MINUTES_PER_DAY = HOURS_PER_DAY * MINUTES_PER_HOUR;

export const DRAG_THRESHOLD_PX = 4;

export const CHIP_OFFSET_PX = { X: 12, Y: 8 } as const;

export const DND_ID_PREFIX = {
  TASK: "task",
  BLOCK: "block",
  RESIZE: "resize",
  EVENT: "event",
  EVENT_RESIZE: "event-resize",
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

export const FALLBACK_TASK_COLOR = "var(--color-gray-500)";

export const PRIORITY_SORT_LAST = Number.MAX_SAFE_INTEGER;

export const PLANNER_VIEW_OPTIONS: Option<PlannerView>[] = [
  { value: PlannerView.DAY, label: "Day" },
  { value: PlannerView.WEEK, label: "Week" },
  { value: PlannerView.MONTH, label: "Month" },
];

export const MONTH_LAYOUT_PX = { DAY_CHROME: 34, CHIP: 24, MORE: 22 } as const;

export const DRAFT_EVENT_COLOR = "var(--color-purple-500)";

export const CALENDAR_EVENT_COPY = {
  NO_TITLE: "(No title)",
  ALL_DAY: "all-day",
  CLOSE: "Close",
  JOIN: "Join meeting",
  OPEN_IN_GOOGLE: "Open in Google Calendar",
  ORGANIZER: "Organizer",
  YOUR_RESPONSE: "Your response",
  TITLE_PLACEHOLDER: "Add title",
  DESCRIPTION_PLACEHOLDER: "Add description",
  LOCATION_PLACEHOLDER: "Add location or call",
  ALL_DAY_OPTION: "All day",
  START_DATE: "Start date",
  END_DATE: "End date",
  START_TIME: "Start time",
  END_TIME: "End time",
  CREATE: "Create event",
  CALENDAR_LABEL: "Calendar",
  NO_CALENDAR: "No calendar to write to",
  CONNECT_TITLE: "Connect a calendar to add events",
  CONNECT_BODY: "Events are saved to Google Calendar. Connect once to create and edit them here.",
  CONNECT_ACTION: "Connect Google Calendar",
  CONNECT_FAILED: "Couldn't start connecting. Try again.",
  NOT_NOW: "Not now",
  CREATE_FAILED: "Couldn't create the event. Try again.",
  UPDATE_FAILED: "Couldn't save the event. Try again.",
  DELETE_FAILED: "Couldn't delete the event. Try again.",
  EDIT: "Edit",
  DELETE: "Delete",
  SAVE: "Save",
  CANCEL: "Cancel",
  DELETE_CONFIRM: "Delete this event?",
  DELETE_NOTIFIES: "Guests will be notified.",
  GOING: "Going?",
  RESPOND_FAILED: "Couldn't send your reply. Try again.",
  OPEN_SETTINGS: "Open settings",
  GUESTS: (count: number, yes: number, maybe: number) =>
    [`${count} ${count === 1 ? "guest" : "guests"}`, yes && `${yes} yes`, maybe && `${maybe} maybe`]
      .filter(Boolean)
      .join(" · "),
} as const;

export const EVENT_CARD_FORMAT = {
  DAY: "EEE d MMM",
} as const;

export const MONTH_COPY = {
  MORE: (count: number) => `+${count} more`,
  OPEN_DAY: (label: string) => `Open ${label}`,
} as const;

export const TASK_TAB_OPTIONS: (Option<TaskTab> & { icon?: RemixiconComponentType })[] = [
  { value: TaskTab.INBOX, label: "Inbox", icon: RiInbox2Line },
  { value: TaskTab.TODAY, label: "Today", icon: RiSunLine },
  { value: TaskTab.ALL, label: "All" },
];

export const TASK_GROUP_LABELS: Record<TaskGroupKey, string> = {
  [TaskGroupKey.OVERDUE]: "Overdue",
  [TaskGroupKey.TODAY]: "Today",
  [TaskGroupKey.UPCOMING]: "Upcoming",
  [TaskGroupKey.NO_DATE]: "No date",
};

export const DATE_GROUPS: TaskGroupKey[] = [
  TaskGroupKey.OVERDUE,
  TaskGroupKey.TODAY,
  TaskGroupKey.UPCOMING,
  TaskGroupKey.NO_DATE,
];

export const TODAY_GROUPS: TaskGroupKey[] = [TaskGroupKey.OVERDUE, TaskGroupKey.TODAY];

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
  EMPTY_TITLE: "Nothing here",
  EMPTY_DESCRIPTION: "Add a task above.",
} as const;

export const TASK_ROW_COPY = {
  COMPLETE: "Complete",
  MOVE: "Move",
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
  SHORTER: `Shorter by ${SNAP_MINUTES} minutes`,
  LONGER: `Longer by ${SNAP_MINUTES} minutes`,
} as const;

export const SHORTCUTS: Record<
  Shortcut,
  { CODE: string; ALT: boolean; MOD: boolean; LABEL: string }
> = {
  [Shortcut.NEW_TASK]: { CODE: "KeyN", ALT: false, MOD: false, LABEL: "N" },
  [Shortcut.LAYOUT_TASKS]: { CODE: "Digit1", ALT: true, MOD: false, LABEL: "⌥1" },
  [Shortcut.LAYOUT_SPLIT]: { CODE: "Digit2", ALT: true, MOD: false, LABEL: "⌥2" },
  [Shortcut.LAYOUT_CALENDAR]: { CODE: "Digit3", ALT: true, MOD: false, LABEL: "⌥3" },
  [Shortcut.TOGGLE_THEME]: { CODE: "KeyD", ALT: true, MOD: false, LABEL: "⌥D" },
  [Shortcut.GO_TODAY]: { CODE: "KeyT", ALT: false, MOD: false, LABEL: "T" },
  [Shortcut.SEARCH]: { CODE: "KeyK", ALT: false, MOD: true, LABEL: "⌘K" },
  [Shortcut.OPEN_SETTINGS]: { CODE: "Comma", ALT: false, MOD: true, LABEL: "⌘," },
  [Shortcut.VIEW_DAY]: { CODE: "KeyD", ALT: false, MOD: false, LABEL: "D" },
  [Shortcut.VIEW_WEEK]: { CODE: "KeyW", ALT: false, MOD: false, LABEL: "W" },
  [Shortcut.VIEW_MONTH]: { CODE: "KeyM", ALT: false, MOD: false, LABEL: "M" },
  [Shortcut.ASK]: { CODE: "KeyJ", ALT: false, MOD: true, LABEL: "⌘J" },
};

export const VIEW_SHORTCUTS: Record<PlannerView, Shortcut> = {
  [PlannerView.DAY]: Shortcut.VIEW_DAY,
  [PlannerView.WEEK]: Shortcut.VIEW_WEEK,
  [PlannerView.MONTH]: Shortcut.VIEW_MONTH,
};

export const ACTION_OPTIONS: IconOption<Shortcut>[] = [
  { value: Shortcut.NEW_TASK, label: "New task", icon: RiAddLine },
  { value: Shortcut.ASK, label: "Ask zaped", icon: RiSparkling2Line },
  { value: Shortcut.GO_TODAY, label: "Go to today", icon: RiSunLine },
  { value: Shortcut.VIEW_DAY, label: "Day view", icon: RiCalendarLine },
  { value: Shortcut.VIEW_WEEK, label: "Week view", icon: RiCalendar2Line },
  { value: Shortcut.VIEW_MONTH, label: "Month view", icon: RiCalendar2Line },
  { value: Shortcut.LAYOUT_TASKS, label: "Show tasks only", icon: RiListCheck3 },
  { value: Shortcut.LAYOUT_SPLIT, label: "Show tasks and calendar", icon: RiLayoutLeft2Line },
  { value: Shortcut.LAYOUT_CALENDAR, label: "Show calendar only", icon: RiCalendar2Line },
  { value: Shortcut.TOGGLE_THEME, label: "Toggle theme", icon: RiContrast2Line },
  { value: Shortcut.OPEN_SETTINGS, label: "Open settings", icon: RiSettings3Line },
];

export const SEARCH_COPY = {
  TITLE: "Search",
  DESCRIPTION: "Search tasks, lists and actions",
  PLACEHOLDER: "Search tasks, lists or actions…",
  EMPTY: "No matches",
  TASKS: "Tasks",
  LISTS: "Lists",
  ACTIONS: "Actions",
  MOVE: "Move",
  OPEN: "Open",
  CLOSE: "Close",
  NO_DATE: "No date",
} as const;

export const LAYOUT_OPTIONS: (IconOption<PlannerLayout> & { shortcut: Shortcut })[] = [
  {
    value: PlannerLayout.TASKS,
    label: "Tasks",
    icon: RiListCheck3,
    shortcut: Shortcut.LAYOUT_TASKS,
  },
  {
    value: PlannerLayout.SPLIT,
    label: "Split",
    icon: RiLayoutLeft2Line,
    shortcut: Shortcut.LAYOUT_SPLIT,
  },
  {
    value: PlannerLayout.CALENDAR,
    label: "Calendar",
    icon: RiCalendar2Line,
    shortcut: Shortcut.LAYOUT_CALENDAR,
  },
];

export const LAYOUT_COLUMNS: Record<PlannerLayout, string> = {
  [PlannerLayout.TASKS]: "grid-cols-1",
  [PlannerLayout.SPLIT]: "grid-cols-[340px_minmax(0,1fr)]",
  [PlannerLayout.CALENDAR]: "grid-cols-1",
};

export const TOOLBAR_COPY = {
  LABEL: "zaped",
  NEW_TASK: "New task",
  SEARCH: "Search",
  CHANGE_LAYOUT: "Change layout",
  LAYOUT: "Layout",
  ACCOUNT: "Account",
  THEME: "Theme",
  SETTINGS: "Settings",
  SIGN_OUT: "Sign out",
} as const;

export enum QuickAddTokenKind {
  LIST = "LIST",
  DATE = "DATE",
  DURATION = "DURATION",
  PRIORITY = "PRIORITY",
}

export const QUICK_ADD_PATTERNS = {
  DURATION: /\b(\d+(?:\.\d+)?)\s*(h|hr|hrs|hours?|m|min|mins|minutes?)\b/gi,
  PRIORITY: /\bp([1-3])\b/gi,
  LIST: /(?<=^|\s)#(\S+)/g,
  LIST_NAME_SPACES: /\s+/g,
  FILLER: /\b(?:for|at|on|by)\s*$/i,
  HOUR_UNIT: /^h/i,
  WHITESPACE: /\s+/g,
} as const;

export const DURATION_UNIT_MINUTES = {
  HOUR: 60,
  MINUTE: 1,
} as const;

export const PRIORITY_LABEL_PREFIX = "P";

export const PRIORITY_TONE: Record<TodoPriority, string> = {
  [TodoPriority.HIGH]: "text-red-base",
  [TodoPriority.MEDIUM]: "text-orange-base",
  [TodoPriority.LOW]: "text-blue-base",
};

export const QUICK_ADD_COPY = {
  ADDS_TO: "Adds to",
  TODAY: "Today",
} as const;

export const TODO_ERRORS = {
  SAVE_FAILED: "Couldn't save that change, so it was undone.",
} as const;

export const LISTS_COPY = {
  LISTS: "Lists",
  NEW_LIST: "New list",
  NAME: "List name",
  CREATE: "Create",
  SAVE: "Save",
  CANCEL: "Cancel",
  DELETE: "Delete",
  EDIT: "Edit",
  MOVE_TO: "Move to",
  COLOUR: "List colour",
} as const;
