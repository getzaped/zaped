import { useState, type ComponentType, type FormEvent, type ReactNode } from "react";
import type { z } from "zod";

export type StepErrors = Record<string, string>;

export type StepFieldsProps<TValues, TContext> = {
  values: TValues;
  setValue: <TKey extends keyof TValues>(key: TKey, value: TValues[TKey]) => void;
  errors: StepErrors;
  context: TContext;
};

export type StepFormProps<TContext> = {
  saved: Record<string, unknown> | null;
  errors: StepErrors;
  context: TContext;
  footer: ReactNode;
  className?: string;
  onSubmit: (payload: unknown) => void;
};

export type ProgressStepView<TContext> = {
  key: string;
  title: string;
  description: string;
  Form: ComponentType<StepFormProps<TContext>>;
};

type StepViewConfig<TValues extends object, TContext> = {
  key: string;
  title: string;
  description: string;
  values: z.ZodType<TValues>;
  defaults: (context: TContext) => TValues;
  Fields: ComponentType<StepFieldsProps<TValues, TContext>>;
  toPayload: (values: TValues, context: TContext) => unknown;
  beforeSubmit?: (values: TValues) => void;
};

export function defineStepView<TValues extends object, TContext>(
  config: StepViewConfig<TValues, TContext>,
): ProgressStepView<TContext> {
  const restore = (context: TContext, saved: Record<string, unknown> | null) => {
    const defaults = config.defaults(context);
    const parsed = config.values.safeParse({ ...defaults, ...saved });
    return parsed.success ? parsed.data : defaults;
  };

  function Form({ saved, errors, context, footer, className, onSubmit }: StepFormProps<TContext>) {
    const [values, setValues] = useState(() => restore(context, saved));
    const { Fields } = config;

    const setValue = <TKey extends keyof TValues>(key: TKey, value: TValues[TKey]) =>
      setValues((current) => ({ ...current, [key]: value }));

    const submit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      config.beforeSubmit?.(values);
      onSubmit(config.toPayload(values, context));
    };

    return (
      <form onSubmit={submit} className={className}>
        <Fields values={values} setValue={setValue} errors={errors} context={context} />
        {footer}
      </form>
    );
  }

  return { key: config.key, title: config.title, description: config.description, Form };
}
