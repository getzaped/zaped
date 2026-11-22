import z from "zod";

import {
  OnboardingStep,
  ProgressStatus,
  ProgressStepStatus,
  ProgressTrack,
} from "../constants/progress";
import { enumValue } from "./enum-value";

const track = enumValue(ProgressTrack);

export const progressStatus = enumValue(ProgressStatus);

export const progressStepStatus = enumValue(ProgressStepStatus);

export const progressTrackInput = z.object({ track });

export const progressStepInput = z.object({
  track,
  stepKey: enumValue(OnboardingStep),
  data: z.unknown(),
});

export const progressOutput = z.object({
  track,
  version: z.number().int(),
  status: progressStatus,
  currentStepKey: enumValue(OnboardingStep).nullable(),
  steps: z.array(
    z.object({
      key: enumValue(OnboardingStep),
      title: z.string(),
      skippable: z.boolean(),
      status: progressStepStatus,
      data: z.record(z.string(), z.unknown()).nullable(),
      errors: z.record(z.string(), z.string()),
    }),
  ),
});

export type ProgressTrackInput = z.infer<typeof progressTrackInput>;
export type ProgressStepInput = z.infer<typeof progressStepInput>;
export type ProgressOutput = z.infer<typeof progressOutput>;
