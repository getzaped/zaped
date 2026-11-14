export enum ProgressTrack {
  ONBOARDING = "ONBOARDING",
}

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

export const FINISHED_STATUSES: ReadonlySet<string> = new Set([
  ProgressStatus.COMPLETED,
  ProgressStatus.DISMISSED,
]);

export const FORM_ERROR_KEY = "_form";
