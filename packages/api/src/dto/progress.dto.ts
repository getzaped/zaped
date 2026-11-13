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

export type ProgressTrackInput = z.infer<typeof progressTrackInput>;
export type ProgressStepInput = z.infer<typeof progressStepInput>;
