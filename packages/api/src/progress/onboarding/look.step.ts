import z from "zod";

import { preferenceFields } from "../../dto/preference.dto";
import { OnboardingStep } from "../../constants/progress";
import { defineStep } from "../define";

export const lookStep = defineStep({
  key: OnboardingStep.LOOK,
  title: "Look & calendar",
  skippable: false,
  input: z.object({
    theme: preferenceFields.theme,
    weekStartsOn: preferenceFields.weekStartsOn,
    clockFormat: preferenceFields.clockFormat,
  }),
  execute: (ctx, value) => ctx.services.preference.update(ctx.userId, value),
});
