import { createFileRoute } from "@tanstack/react-router";

import { SignUpPage, authSearchSchema } from "@/modules/auth";

export const Route = createFileRoute("/_public/sign-up")({
  validateSearch: authSearchSchema,
  component: RouteComponent,
});

function RouteComponent() {
  const { redirect } = Route.useSearch();
  return <SignUpPage redirect={redirect} />;
}
