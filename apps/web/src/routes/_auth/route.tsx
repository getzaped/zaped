import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";

import { authClient } from "@/modules/auth";

export const Route = createFileRoute("/_auth")({
  component: Outlet,
  beforeLoad: async () => {
    const session = await authClient.getSession();
    if (!session.data) {
      throw redirect({
        to: "/login",
      });
    }
    return { session };
  },
});
