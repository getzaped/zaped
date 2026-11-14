import { ORPCError } from "@orpc/server";
import type { z } from "zod";

import {
  PROGRESS_ERRORS,
  type ProgressStepKey,
  type ProgressTrackValue,
} from "../constants/progress";
import type { ListService } from "../services/list.service";
import type { PreferenceService } from "../services/preference.service";
import type { TodoService } from "../services/todo.service";

export type StepErrors = Record<string, string>;

export type StepData = Record<string, unknown>;

export type StepServices = {
  preference: PreferenceService;
  list: ListService;
  todo: TodoService;
};

export type StepContext = { userId: string; services: StepServices };

export type StepResult = { ok: true; data: StepData } | { ok: false; errors: StepErrors };

export type ProgressStepDefinition = {
  key: ProgressStepKey;
  title: string;
  skippable: boolean;
  run: (ctx: StepContext, data: unknown) => Promise<StepResult>;
};

export type TrackDefinition = {
  track: ProgressTrackValue;
  version: number;
  steps: ProgressStepDefinition[];
};

type StepConfig<TInput extends StepData> = {
  key: ProgressStepKey;
  title: string;
  skippable: boolean;
  input: z.ZodType<TInput>;
  validate?: (ctx: StepContext, value: TInput) => Promise<StepErrors>;
  execute: (ctx: StepContext, value: TInput) => Promise<unknown>;
};

const errorsOf = (error: z.ZodError): StepErrors => {
  const errors: StepErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || PROGRESS_ERRORS.FORM;
    errors[key] ??= issue.message;
  }
  return errors;
};

export function defineStep<TInput extends StepData>({
  key,
  title,
  skippable,
  input,
  validate,
  execute,
}: StepConfig<TInput>): ProgressStepDefinition {
  return {
    key,
    title,
    skippable,
    run: async (ctx, data) => {
      const parsed = input.safeParse(data);
      if (!parsed.success) return { ok: false, errors: errorsOf(parsed.error) };
      const errors = (await validate?.(ctx, parsed.data)) ?? {};
      if (Object.keys(errors).length > 0) return { ok: false, errors };
      try {
        await execute(ctx, parsed.data);
      } catch (error) {
        if (!(error instanceof ORPCError)) throw error;
        return { ok: false, errors: { [PROGRESS_ERRORS.FORM]: error.message } };
      }
      return { ok: true, data: parsed.data };
    },
  };
}

export const defineTrack = (track: TrackDefinition) => track;
