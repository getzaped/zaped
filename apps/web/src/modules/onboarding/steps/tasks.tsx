import { ChipSwatch, ChipToken } from "@zaped/ui/components/chip";
import { Input } from "@zaped/ui/components/input";
import { z } from "zod";

import { parseQuickAdd, QuickAddTokenKind } from "@/modules/planner";
import { defineStepView, type StepFieldsProps } from "@/shared/progress/define";

import { ONBOARDING_COPY, ONBOARDING_LIMITS, OnboardingStep } from "../constants";
import type { OnboardingContext } from "../types";

const tasksValues = z.object({ texts: z.array(z.string()) });

type TasksValues = z.infer<typeof tasksValues>;

const parse = (text: string, { now, lists, preferences }: OnboardingContext) =>
  parseQuickAdd(text, now, lists, preferences.clockFormat);

function TasksFields({
  values,
  setValue,
  context,
}: StepFieldsProps<TasksValues, OnboardingContext>) {
  return (
    <div className="flex flex-col gap-3">
      {values.texts.map((text, index) => {
        const parsed = parse(text, context);
        const list = context.lists.find((candidate) => candidate.id === parsed.listId);
        const tokens = parsed.tokens.filter((token) => token.kind !== QuickAddTokenKind.LIST);
        return (
          <div key={index} className="flex flex-col gap-1.5">
            <Input
              aria-label={ONBOARDING_COPY.TASK_LABEL(index)}
              placeholder={ONBOARDING_COPY.TASK_PLACEHOLDERS[index]}
              value={text}
              onChange={(event) =>
                setValue(
                  "texts",
                  values.texts.map((current, at) => (at === index ? event.target.value : current)),
                )
              }
            />
            {parsed.title && (list || tokens.length > 0) && (
              <div className="flex flex-wrap gap-1.5">
                {list && (
                  <ChipToken>
                    <ChipSwatch style={{ background: list.color }} />
                    {list.name}
                  </ChipToken>
                )}
                {tokens.map((token) => (
                  <ChipToken key={token.kind}>{token.label}</ChipToken>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export const tasksStep = defineStepView<TasksValues, OnboardingContext>({
  key: OnboardingStep.TASKS,
  title: ONBOARDING_COPY.TASKS_TITLE,
  description: ONBOARDING_COPY.TASKS_DESCRIPTION,
  values: tasksValues,
  defaults: () => ({ texts: Array.from({ length: ONBOARDING_LIMITS.TASKS }, () => "") }),
  Fields: TasksFields,
  toPayload: ({ texts }, context) => ({
    tasks: texts
      .map((text) => parse(text, context))
      .filter((parsed) => parsed.title)
      .map(({ title, listId, dueOn, scheduledAt, duration, priority }) => ({
        text: title,
        listId,
        dueOn,
        scheduledAt,
        duration: duration ?? (scheduledAt ? context.preferences.blockMinutes : undefined),
        priority,
      })),
  }),
});
