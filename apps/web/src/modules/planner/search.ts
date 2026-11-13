import { z } from "zod";

import { PlannerLayout, PlannerView, TaskTab } from "./constants";

export const plannerSearchSchema = z.object({
  date: z.iso.date().optional().catch(undefined),
  view: z.enum(PlannerView).catch(PlannerView.WEEK),
  layout: z.enum(PlannerLayout).catch(PlannerLayout.SPLIT),
  tab: z.enum(TaskTab).catch(TaskTab.TODAY),
  listId: z.uuid().optional().catch(undefined),
});
