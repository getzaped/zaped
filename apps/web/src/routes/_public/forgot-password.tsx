import { createFileRoute } from "@tanstack/react-router";

import { ForgotPasswordPage } from "@/modules/auth";

export const Route = createFileRoute("/_public/forgot-password")({
  component: ForgotPasswordPage,
});
