import { createFileRoute } from "@tanstack/react-router";

import { PlannerPage, plannerSearchSchema } from "@/modules/planner";

export const Route = createFileRoute("/_auth/planner")({
  validateSearch: plannerSearchSchema,
  staticData: { bare: true },
  component: PlannerPage,
});
