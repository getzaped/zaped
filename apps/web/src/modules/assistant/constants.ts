export const AI_MODEL = {
  CHAT: "gemini-3.5-flash-lite",
  TEMPERATURE: 0.3,
} as const;

export enum AssistantTool {
  GET_AGENDA = "get_agenda",
  GET_OPEN_TASKS = "get_open_tasks",
  GET_LISTS = "get_lists",
  FIND_FREE_TIME = "find_free_time",
}

export const AGENDA_LIMITS = {
  MAX_DAYS: 14,
  MAX_STEPS: 5,
  MIN_FREE_MINUTES: 5,
  DAY_END_HOUR: 22,
  DEFAULT_TASK_MINUTES: 30,
  ROUND_MINUTES: 15,
} as const;

export const AGENDA_FORMAT = {
  DAY: "yyyy-MM-dd",
  TIME: "yyyy-MM-dd HH:mm",
  CLOCK: "HH:mm",
  WEEKDAY: "EEEE",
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
};

export const ASSISTANT_COPY = {
  LABEL: "Ask zaped",
  PLACEHOLDER: "Ask about your day",
  SEND: "Send",
  STOP: "Stop",
  NEW_CHAT: "New chat",
  CLOSE: "Close",
  THINKING: "Thinking",
  EMPTY_TITLE: "Ask about your plans",
  EMPTY_DESCRIPTION: "I can read your calendar, tasks and lists. I can't change anything yet.",
} as const;

export const STARTER_PROMPTS = [
  "How does my day look?",
  "What should I do first?",
  "When am I free tomorrow?",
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
