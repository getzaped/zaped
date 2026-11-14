import { createFileRoute, redirect } from "@tanstack/react-router";

import { OnboardingPage, PLANNER_PATH } from "@/modules/onboarding";
import { ProgressTrack } from "@/shared/progress/constants";
import { isProgressFinished } from "@/shared/progress/require-progress";

export const Route = createFileRoute("/_auth/onboarding")({
  staticData: { bare: true },
  beforeLoad: async ({ context }) => {
    if (await isProgressFinished(context.queryClient, ProgressTrack.ONBOARDING)) {
      throw redirect({ to: PLANNER_PATH });
    }
  },
  component: OnboardingPage,
});
