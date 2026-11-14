import type { ProgressStepView } from "@/shared/progress/define";

import { listsStep } from "./steps/lists";
import { lookStep } from "./steps/look";
import { planStep } from "./steps/plan";
import { tasksStep } from "./steps/tasks";
import type { OnboardingContext } from "./types";

export const ONBOARDING_STEPS: ProgressStepView<OnboardingContext>[] = [
  lookStep,
  planStep,
  listsStep,
  tasksStep,
];
