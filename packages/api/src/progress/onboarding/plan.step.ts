import z from "zod";

import { preferenceFields } from "../../dto/preference.dto";
import { OnboardingStep } from "../../constants/progress";
import { defineStep } from "../define";

export const planStep = defineStep({
  key: OnboardingStep.PLAN,
  title: "How you plan",
  skippable: false,
  input: z.object({
    defaultLayout: preferenceFields.defaultLayout,
    defaultView: preferenceFields.defaultView,
    blockMinutes: preferenceFields.blockMinutes,
  }),
  execute: (ctx, value) => ctx.services.preference.update(ctx.userId, value),
});
