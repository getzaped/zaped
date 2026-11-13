import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";

import { authClient } from "@/modules/auth";
import { PreferenceTheme } from "@/shared/components/preference-theme";
import { hydratePreferences } from "@/shared/stores/preferences";

function AuthLayout() {
  return (
    <>
      <PreferenceTheme />
      <Outlet />
    </>
  );
}

export const Route = createFileRoute("/_auth")({
  component: AuthLayout,
  beforeLoad: async () => {
    const session = await authClient.getSession();
    if (!session.data) {
      throw redirect({
        to: "/login",
      });
    }
    return { session };
  },
  loader: async ({ context }) => {
    const userId = context.session.data?.user.id;
    if (userId) await hydratePreferences(userId);
  },
});
