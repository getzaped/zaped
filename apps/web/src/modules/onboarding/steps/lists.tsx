import { RiAddLine } from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import { Chip, ChipSwatch } from "@zaped/ui/components/chip";
import { Input } from "@zaped/ui/components/input";
import { useState } from "react";
import { z } from "zod";

import { LIST_DEFAULT_COLORS, LIST_NAME_MAX_LENGTH } from "@/constants/list";
import { defineStepView, type StepFieldsProps } from "@/shared/progress/define";

import { ONBOARDING_COPY, ONBOARDING_LIMITS, OnboardingStep, SUGGESTED_LISTS } from "../constants";
import type { OnboardingContext } from "../types";

const listsValues = z.object({
  lists: z.array(z.object({ name: z.string(), color: z.string() })),
});

type ListsValues = z.infer<typeof listsValues>;

type NewList = ListsValues["lists"][number];

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

const nextColor = (lists: NewList[]) =>
  LIST_DEFAULT_COLORS.find((color) => !lists.some((list) => list.color === color)) ??
  LIST_DEFAULT_COLORS[0];

function ListsFields({ values, setValue }: StepFieldsProps<ListsValues, OnboardingContext>) {
  const [draft, setDraft] = useState("");
  const { lists } = values;
  const full = lists.length >= ONBOARDING_LIMITS.LISTS;
  const custom = lists.filter(
    (list) => !SUGGESTED_LISTS.some((suggestion) => sameName(suggestion.label, list.name)),
  );
  const options = [
    ...SUGGESTED_LISTS.map(({ label, color }) => ({ name: label, color })),
    ...custom,
  ];
  const isPicked = (name: string) => lists.some((list) => sameName(list.name, name));

  const toggle = (option: NewList, pressed: boolean) =>
    setValue(
      "lists",
      pressed ? [...lists, option] : lists.filter((list) => !sameName(list.name, option.name)),
    );

  const add = () => {
    const name = draft.trim();
    if (!name || full) return;
    if (!isPicked(name)) setValue("lists", [...lists, { name, color: nextColor(lists) }]);
    setDraft("");
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const pressed = isPicked(option.name);
          return (
            <Chip
              key={option.name}
              pressed={pressed}
              disabled={!pressed && full}
              onPressedChange={(next: boolean) => toggle(option, next)}
            >
              <ChipSwatch style={{ background: option.color }} />
              {option.name}
            </Chip>
          );
        })}
      </div>
      <div className="flex gap-2">
        <Input
          aria-label={ONBOARDING_COPY.CUSTOM_LIST_LABEL}
          placeholder={ONBOARDING_COPY.CUSTOM_LIST_PLACEHOLDER}
          value={draft}
          maxLength={LIST_NAME_MAX_LENGTH}
          disabled={full}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            add();
          }}
        />
        <Button variant="outline" onClick={add} disabled={full || !draft.trim()}>
          <RiAddLine data-icon="inline-start" />
          {ONBOARDING_COPY.ADD_LIST}
        </Button>
      </div>
    </div>
  );
}

export const listsStep = defineStepView<ListsValues, OnboardingContext>({
  key: OnboardingStep.LISTS,
  title: ONBOARDING_COPY.LISTS_TITLE,
  description: ONBOARDING_COPY.LISTS_DESCRIPTION,
  values: listsValues,
  defaults: () => ({ lists: [] }),
  Fields: ListsFields,
  toPayload: (values) => values,
});
