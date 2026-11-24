import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";

import { AuthShell, HOME_PATH, authClient } from "@/modules/auth";

function PublicLayout() {
  return (
    <AuthShell>
      <Outlet />
    </AuthShell>
  );
}

export const Route = createFileRoute("/_public")({
  component: PublicLayout,
  beforeLoad: async () => {
    const session = await authClient.getSession();
    if (session.data) throw redirect({ to: HOME_PATH });
  },
});
