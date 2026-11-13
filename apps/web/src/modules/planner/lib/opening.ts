import { z } from "zod";

import type { Preferences } from "@/shared/hooks/use-preferences";

import { PlannerLayout, PlannerView, TaskTab } from "../constants";

const openingSchema = z.object({
  view: z.enum(PlannerView).catch(PlannerView.WEEK),
  layout: z.enum(PlannerLayout).catch(PlannerLayout.SPLIT),
  tab: z.enum(TaskTab).catch(TaskTab.TODAY),
});

export const openingDefaults = (preferences: Preferences) =>
  openingSchema.parse({
    view: preferences.defaultView,
    layout: preferences.defaultLayout,
    tab: preferences.defaultTab,
  });
