import type { List } from "@/modules/planner";
import type { Preferences } from "@/shared/hooks/use-preferences";

export type OnboardingContext = {
  preferences: Preferences;
  lists: List[];
  now: Date;
};
