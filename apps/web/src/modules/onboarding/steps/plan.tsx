import { z } from "zod";

import {
  LAYOUT_OPTIONS,
  PLANNER_VIEW_OPTIONS,
  PlannerLayout,
  PlannerView,
  openingDefaults,
} from "@/modules/planner";
import { BLOCK_MINUTE_OPTIONS } from "@/modules/settings";
import { Choice } from "@/shared/components/choice";
import { defineStepView } from "@/shared/progress/define";
import { updatePreferences } from "@/shared/stores/preferences";

import { Setting } from "../components/setting";
import { ONBOARDING_COPY, OnboardingStep } from "../constants";
import type { OnboardingContext } from "../types";

const planValues = z.object({
  defaultLayout: z.enum(PlannerLayout),
  defaultView: z.enum(PlannerView),
  blockMinutes: z.number(),
});

export const planStep = defineStepView<z.infer<typeof planValues>, OnboardingContext>({
  key: OnboardingStep.PLAN,
  title: ONBOARDING_COPY.PLAN_TITLE,
  description: ONBOARDING_COPY.PLAN_DESCRIPTION,
  values: planValues,
  defaults: ({ preferences }) => {
    const opening = openingDefaults(preferences);
    return {
      defaultLayout: opening.layout,
      defaultView: opening.view,
      blockMinutes: preferences.blockMinutes,
    };
  },
  Fields: ({ values, setValue }) => (
    <div className="flex flex-col gap-5">
      <Setting label={ONBOARDING_COPY.LAYOUT}>
        <Choice
          label={ONBOARDING_COPY.LAYOUT}
          value={values.defaultLayout}
          options={LAYOUT_OPTIONS}
          onChange={(defaultLayout) => setValue("defaultLayout", defaultLayout)}
        />
      </Setting>
      <Setting label={ONBOARDING_COPY.VIEW}>
        <Choice
          label={ONBOARDING_COPY.VIEW}
          value={values.defaultView}
          options={PLANNER_VIEW_OPTIONS}
          onChange={(defaultView) => setValue("defaultView", defaultView)}
        />
      </Setting>
      <Setting label={ONBOARDING_COPY.BLOCK_MINUTES}>
        <Choice
          label={ONBOARDING_COPY.BLOCK_MINUTES}
          value={values.blockMinutes}
          options={BLOCK_MINUTE_OPTIONS}
          onChange={(blockMinutes) => setValue("blockMinutes", blockMinutes)}
        />
      </Setting>
    </div>
  ),
  toPayload: (values) => values,
  beforeSubmit: (values) => updatePreferences(values),
});
