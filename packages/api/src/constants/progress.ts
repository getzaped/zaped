export enum ProgressTrack {
  ONBOARDING = "ONBOARDING",
}

export type ProgressTrackValue = `${ProgressTrack}`;

export enum ProgressStatus {
  IN_PROGRESS = "IN_PROGRESS",
  COMPLETED = "COMPLETED",
  DISMISSED = "DISMISSED",
}

export enum ProgressStepStatus {
  PENDING = "PENDING",
  COMPLETED = "COMPLETED",
  SKIPPED = "SKIPPED",
}

export enum OnboardingStep {
  LOOK = "LOOK",
  PLAN = "PLAN",
  LISTS = "LISTS",
  TASKS = "TASKS",
}

export type ProgressStepKey = `${OnboardingStep}`;

export const PROGRESS_ERRORS = {
  NOT_CURRENT: "That step isn't the current one",
  NOT_SKIPPABLE: "That step can't be skipped",
  FINISHED: "This is already finished",
  NO_PREVIOUS: "There's no earlier step",
  FORM: "_form",
} as const;

export const ONBOARDING_LIMITS = {
  LISTS: 6,
  TASKS: 3,
} as const;
