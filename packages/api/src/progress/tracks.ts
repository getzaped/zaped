import { ProgressTrack, type ProgressTrackValue } from "../constants/progress";
import type { TrackDefinition } from "./define";
import { onboardingTrack } from "./onboarding";

export const TRACKS: Record<ProgressTrackValue, TrackDefinition> = {
  [ProgressTrack.ONBOARDING]: onboardingTrack,
};
