import { createFileRoute } from "@tanstack/react-router";

import { ResetPasswordPage, resetPasswordSearchSchema } from "@/modules/auth";

export const Route = createFileRoute("/_public/reset-password")({
  validateSearch: resetPasswordSearchSchema,
  component: RouteComponent,
});

function RouteComponent() {
  const { token, error } = Route.useSearch();
  return <ResetPasswordPage token={token} error={error} />;
}
