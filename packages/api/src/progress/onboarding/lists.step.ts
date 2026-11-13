import z from "zod";

import { createListInput } from "../../dto/list.dto";
import { ONBOARDING_LIMITS, OnboardingStep } from "../../constants/progress";
import { defineStep } from "../define";

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export const listsStep = defineStep({
  key: OnboardingStep.LISTS,
  title: "Your lists",
  skippable: true,
  input: z.object({ lists: z.array(createListInput).max(ONBOARDING_LIMITS.LISTS) }),
  execute: async (ctx, { lists }) => {
    const existing = await ctx.services.list.getAll(ctx.userId);
    const fresh = lists.filter(
      (list, index) =>
        !existing.some((other) => sameName(other.name, list.name)) &&
        lists.findIndex((other) => sameName(other.name, list.name)) === index,
    );
    for (const list of fresh) await ctx.services.list.create(ctx.userId, list);
  },
});
