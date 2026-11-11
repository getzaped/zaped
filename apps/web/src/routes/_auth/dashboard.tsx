import { createFileRoute } from "@tanstack/react-router";

import { DashboardPage } from "@/modules/dashboard";

export const Route = createFileRoute("/_auth/dashboard")({
  component: RouteComponent,
});

function RouteComponent() {
  const { session } = Route.useRouteContext();

  return <DashboardPage userName={session.data?.user.name} />;
}
