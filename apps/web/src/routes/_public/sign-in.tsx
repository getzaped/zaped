import { createFileRoute } from "@tanstack/react-router";

import { SignInPage, authSearchSchema } from "@/modules/auth";

export const Route = createFileRoute("/_public/sign-in")({
  validateSearch: authSearchSchema,
  component: RouteComponent,
});

function RouteComponent() {
  const { redirect } = Route.useSearch();
  return <SignInPage redirect={redirect} />;
}
