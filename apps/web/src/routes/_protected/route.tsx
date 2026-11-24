import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";

import { SIGN_IN_PATH, authClient } from "@/modules/auth";
import { ONBOARDING_PATH } from "@/modules/onboarding";
import { PreferenceTheme } from "@/shared/components/preference-theme";
import { CalendarNotices } from "@/shared/notices/calendar-notices";
import { ProgressTrack } from "@/shared/progress/constants";
import { requireProgress } from "@/shared/progress/require-progress";
import { hydratePreferences } from "@/shared/stores/preferences";

function AuthLayout() {
  return (
    <>
      <PreferenceTheme />
      <CalendarNotices />
      <Outlet />
    </>
  );
}

export const Route = createFileRoute("/_protected")({
  component: AuthLayout,
  beforeLoad: async ({ context, location }) => {
    const session = await authClient.getSession();
    if (!session.data) {
      throw redirect({
        to: SIGN_IN_PATH,
        search: { redirect: location.href },
      });
    }
    if (location.pathname !== ONBOARDING_PATH) {
      await requireProgress({
        queryClient: context.queryClient,
        track: ProgressTrack.ONBOARDING,
        redirectTo: ONBOARDING_PATH,
      });
    }
    return { session };
  },
  loader: async ({ context }) => {
    const userId = context.session.data?.user.id;
    if (userId) await hydratePreferences(userId);
  },
});
