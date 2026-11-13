import { z } from "zod";

import { PlannerLayout, PlannerView, TaskTab } from "./constants";

export const plannerSearchSchema = z.object({
  date: z.iso.date().optional().catch(undefined),
  view: z.enum(PlannerView).optional().catch(undefined),
  layout: z.enum(PlannerLayout).optional().catch(undefined),
  tab: z.enum(TaskTab).optional().catch(undefined),
  listId: z.uuid().optional().catch(undefined),
});
