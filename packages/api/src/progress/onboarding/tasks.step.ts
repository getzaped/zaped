import z from "zod";

import { createTodoInput } from "../../dto/todo.dto";
import { ONBOARDING_LIMITS, OnboardingStep } from "../../constants/progress";
import { defineStep } from "../define";

export const tasksStep = defineStep({
  key: OnboardingStep.TASKS,
  title: "First tasks",
  skippable: true,
  input: z.object({ tasks: z.array(createTodoInput).max(ONBOARDING_LIMITS.TASKS) }),
  execute: async (ctx, { tasks }) => {
    for (const task of tasks) await ctx.services.todo.create(ctx.userId, task);
  },
});
