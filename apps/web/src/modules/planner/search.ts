import { z } from "zod";

import { PlannerLayout, PlannerView } from "./constants";

export const plannerSearchSchema = z.object({
  date: z.iso.date().optional().catch(undefined),
  view: z.enum(PlannerView).catch(PlannerView.WEEK),
  layout: z.enum(PlannerLayout).catch(PlannerLayout.SPLIT),
});
