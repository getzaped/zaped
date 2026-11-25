export const AI_MODEL = {
  CHAT: "gemini-3.5-flash-lite",
  TEMPERATURE: 0.3,
} as const;

export enum AssistantTool {
  GET_AGENDA = "get_agenda",
  GET_OPEN_TASKS = "get_open_tasks",
  GET_LISTS = "get_lists",
  FIND_FREE_TIME = "find_free_time",
  GET_CALENDARS = "get_calendars",
  PROPOSE_CHANGES = "propose_changes",
}

export const AGENDA_LIMITS = {
  MAX_DAYS: 14,
  MAX_STEPS: 5,
  MIN_FREE_MINUTES: 5,
  DAY_END_HOUR: 22,
  DEFAULT_TASK_MINUTES: 30,
  ROUND_MINUTES: 15,
  MAX_CHANGES: 20,
  MIN_TASK_MINUTES: 5,
  MAX_TASK_MINUTES: 720,
} as const;

export const AGENDA_FORMAT = {
  DAY: "yyyy-MM-dd",
  TIME: "yyyy-MM-dd HH:mm",
  CLOCK: "HH:mm",
  WEEKDAY: "EEEE",
  CARD_DAY: "EEE d MMM",
} as const;

export const CLOCK_PATTERNS = {
  H24: "HH:mm",
  H12: "h:mm a",
} as const;

export const PRIORITY_NAMES: Record<number, string> = {
  1: "P1 (high)",
  2: "P2 (medium)",
  3: "P3 (low)",
};

export enum ChatRole {
  USER = "USER",
  ASSISTANT = "ASSISTANT",
  ERROR = "ERROR",
}

export const TOOL_STEP_LABELS: Record<AssistantTool, string> = {
  [AssistantTool.GET_AGENDA]: "Looked at your agenda",
  [AssistantTool.GET_OPEN_TASKS]: "Looked at your open tasks",
  [AssistantTool.GET_LISTS]: "Looked at your lists",
  [AssistantTool.FIND_FREE_TIME]: "Looked for free time",
  [AssistantTool.GET_CALENDARS]: "Looked at your calendars",
  [AssistantTool.PROPOSE_CHANGES]: "Suggested changes",
};

export enum ChangeAction {
  CREATE_TASK = "create_task",
  UPDATE_TASK = "update_task",
  COMPLETE_TASK = "complete_task",
  DELETE_TASK = "delete_task",
  CREATE_EVENT = "create_event",
  MOVE_EVENT = "move_event",
  DELETE_EVENT = "delete_event",
  RSVP_EVENT = "rsvp_event",
}

export enum RsvpChoice {
  ACCEPTED = "accepted",
  TENTATIVE = "tentative",
  DECLINED = "declined",
}

export enum DiffKind {
  ADD = "add",
  MOVE = "move",
  REMOVE = "remove",
  CHANGE = "change",
}

export enum ProposalStatus {
  PENDING = "PENDING",
  APPLYING = "APPLYING",
  APPLIED = "APPLIED",
  PARTLY_APPLIED = "PARTLY_APPLIED",
  UNDOING = "UNDOING",
  UNDONE = "UNDONE",
  DISMISSED = "DISMISSED",
}

export const RSVP_LABELS: Record<string, string> = {
  ACCEPTED: "Going",
  TENTATIVE: "Maybe",
  DECLINED: "Not going",
  NEEDS_ACTION: "No reply",
};

export const CHANGE_COPY = {
  NEW_TASK: "New task",
  NEW_EVENT: "New event",
  UNSCHEDULED: "Unscheduled",
  NO_DUE: "No due date",
  DUE: "Due",
  RENAMED: "Renamed",
  MOVED_TO: "Moved to",
  MARK_DONE: "Mark done",
  MARK_OPEN: "Mark not done",
  DELETE_TASK: "Delete task",
  DELETE_EVENT: "Delete event",
  GUESTS_NOTIFIED: "guests are notified",
  RSVP: "Reply",
  CLASHES_WITH: "Clashes with",
  NO_UNDO: "Can't be undone",
  ALL_DAY: "All day",
  TODAY: "Today",
  TOMORROW: "Tomorrow",
} as const;

export const PROPOSAL_COPY = {
  APPLY: (count: number) => `Apply ${count} ${count === 1 ? "change" : "changes"}`,
  DISMISS: "Dismiss",
  UNDO: "Undo",
  APPLIED: "Applied",
  PARTLY_APPLIED: "Some changes failed",
  UNDONE: "Undone",
  DISMISSED: "Dismissed",
  FAILED: "Couldn't apply this change",
  UNDO_FAILED: "Some changes couldn't be undone",
} as const;

export const ASSISTANT_COPY = {
  LABEL: "Ask zaped",
  PLACEHOLDER: "Ask about your day",
  SEND: "Send",
  STOP: "Stop",
  NEW_CHAT: "New chat",
  CLOSE: "Close",
  THINKING: "Thinking",
  EMPTY_TITLE: "Ask about your plans",
  EMPTY_DESCRIPTION:
    "I can read your calendar, tasks and lists, and suggest changes you can apply with one click.",
} as const;

export const STARTER_PROMPTS = [
  "How does my day look?",
  "What should I do first?",
  "Plan my afternoon",
] as const;

export enum AssistantErrorKind {
  UNAVAILABLE = "UNAVAILABLE",
  OFFLINE = "OFFLINE",
  BUSY = "BUSY",
  FAILED = "FAILED",
}

export const ASSISTANT_ERRORS: Record<AssistantErrorKind, string> = {
  [AssistantErrorKind.UNAVAILABLE]: "The assistant isn't available here.",
  [AssistantErrorKind.OFFLINE]: "You're offline. Try again when you're connected.",
  [AssistantErrorKind.BUSY]: "The assistant is busy right now. Try again in a minute.",
  [AssistantErrorKind.FAILED]: "Something went wrong. Try asking again.",
};

export const HTTP_STATUS = {
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  TOO_MANY_REQUESTS: 429,
  SERVER_ERROR: 500,
  UNAVAILABLE: 503,
} as const;
