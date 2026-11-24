import { createFileRoute } from "@tanstack/react-router";

import { IntegrationsPage, integrationsSearchSchema } from "@/modules/settings";

export const Route = createFileRoute("/_protected/settings/integrations")({
  validateSearch: integrationsSearchSchema,
  component: IntegrationsPage,
});
