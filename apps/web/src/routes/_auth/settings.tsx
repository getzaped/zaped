import { createFileRoute } from "@tanstack/react-router";

import { SettingsPage, settingsSearchSchema } from "@/modules/settings";

export const Route = createFileRoute("/_auth/settings")({
  staticData: { bare: true },
  validateSearch: settingsSearchSchema,
  component: SettingsPage,
});
