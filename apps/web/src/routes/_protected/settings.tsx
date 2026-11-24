import { createFileRoute } from "@tanstack/react-router";

import { SettingsLayout } from "@/modules/settings";

export const Route = createFileRoute("/_protected/settings")({
  component: SettingsLayout,
});
