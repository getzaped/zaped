export enum OnboardingStep {
  LOOK = "LOOK",
  PLAN = "PLAN",
  LISTS = "LISTS",
  TASKS = "TASKS",
}

export const ONBOARDING_PATH = "/onboarding";

export const PLANNER_PATH = "/planner";

export const ONBOARDING_LIMITS = {
  LISTS: 6,
  TASKS: 3,
} as const;

export const SUNDAY_WEEK_INFO_DAY = 7;

export const TWELVE_HOUR_CYCLES: ReadonlySet<string> = new Set(["h11", "h12"]);

export const SUGGESTED_LISTS: { label: string; color: string }[] = [
  { label: "Work", color: "#335cff" },
  { label: "Personal", color: "#fb4ba3" },
  { label: "Errands", color: "#fa7319" },
  { label: "Health", color: "#1fc16b" },
  { label: "Learning", color: "#7d52f4" },
];

export const ONBOARDING_COPY = {
  BRAND: "zaped",
  SKIP_SETUP: "Skip setup",
  BACK: "Back",
  CONTINUE: "Continue",
  FINISH: "Finish",
  SKIP_STEP: "Skip this step",
  PROGRESS_LABEL: "Setup progress",
  STEP_OF: (step: number, total: number) => `Step ${step} of ${total}`,
  LOOK_TITLE: "Make it yours",
  LOOK_DESCRIPTION:
    "Pick how zaped looks and how your week reads. You can change this later in Settings.",
  THEME: "Theme",
  WEEK_START: "Week starts on",
  CLOCK: "Clock",
  PLAN_TITLE: "How do you plan?",
  PLAN_DESCRIPTION: "Choose what the planner shows when you open it.",
  LAYOUT: "Layout",
  VIEW: "Calendar view",
  BLOCK_MINUTES: "Default block length",
  LISTS_TITLE: "Sort your tasks into lists",
  LISTS_DESCRIPTION: "Everything lands in your Inbox. Add a few lists to keep things apart.",
  CUSTOM_LIST_LABEL: "New list",
  CUSTOM_LIST_PLACEHOLDER: "Add your own, e.g. Side project",
  ADD_LIST: "Add",
  TASKS_TITLE: "Add your first tasks",
  TASKS_DESCRIPTION: "Type naturally. Dates, times, lengths and #lists are picked up as you type.",
  TASK_LABEL: (index: number) => `Task ${index + 1}`,
  TASK_PLACEHOLDERS: [
    "Call the bank tomorrow 10am",
    "Plan the week friday 4pm 30m",
    "Buy groceries #errands",
  ],
} as const;
