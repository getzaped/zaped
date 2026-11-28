import { createFileRoute } from "@tanstack/react-router";

import { PreferencesPage } from "@/modules/settings";

export const Route = createFileRoute("/_auth/settings/")({
  component: PreferencesPage,
});
