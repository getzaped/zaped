import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";

import { authClient } from "@/modules/auth";
import { PreferenceTheme } from "@/shared/components/preference-theme";
import { preferencesQuery } from "@/shared/hooks/use-preferences";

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
  loader: ({ context }) => context.queryClient.ensureQueryData(preferencesQuery()),
});
