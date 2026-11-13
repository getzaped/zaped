import { ProgressTrack } from "../../constants/progress";
import { defineTrack } from "../define";
import { listsStep } from "./lists.step";
import { lookStep } from "./look.step";
import { planStep } from "./plan.step";
import { tasksStep } from "./tasks.step";

export const onboardingTrack = defineTrack({
  track: ProgressTrack.ONBOARDING,
  version: 1,
  steps: [lookStep, planStep, listsStep, tasksStep],
});
