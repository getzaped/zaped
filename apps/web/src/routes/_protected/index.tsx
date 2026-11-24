import { createFileRoute } from "@tanstack/react-router";

import { PlannerPage, plannerSearchSchema } from "@/modules/planner";

export const Route = createFileRoute("/_protected/")({
  validateSearch: plannerSearchSchema,
  component: PlannerPage,
});
