import { createFileRoute } from "@tanstack/react-router";

import { PreferencesPage } from "@/modules/settings";

export const Route = createFileRoute("/_protected/settings/")({
  component: PreferencesPage,
});
