import { RiErrorWarningFill, RiInformationFill } from "@remixicon/react";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@zaped/ui/components/field";
import { Input } from "@zaped/ui/components/input";
import { LabelAsterisk, LabelSub } from "@zaped/ui/components/label";
import { Switch } from "@zaped/ui/components/switch";
import { Textarea } from "@zaped/ui/components/textarea";

import { defineStory } from "../lib/story";

export const fieldStory = defineStory({
  id: "field",
  title: "Field",
  group: "Primitives",
  description:
    "shadcn's Field parts with our label and hint: a medium label with an optional asterisk or sub-label, 4px to the control, and a muted hint or a red error below, each with an optional icon. A settings row is Field orientation horizontal with a Switch; a choice card is FieldLabel around a Field with a radio or checkbox.",
  args: {
    state: { control: "select", options: ["default", "invalid", "disabled"], default: "default" },
    required: { control: "boolean", default: true },
    sub: { control: "boolean", default: false },
    icon: { control: "boolean", default: true },
  },
  render: (a) => {
    const invalid = a.state === "invalid";
    const disabled = a.state === "disabled";
    return (
      <FieldGroup key={String(a.state)} className="w-80">
        <Field data-invalid={invalid || undefined} data-disabled={disabled || undefined}>
          <FieldLabel htmlFor="title" aria-disabled={disabled || undefined}>
            Title
            {a.required && <LabelAsterisk />}
            {a.sub && <LabelSub>(Optional)</LabelSub>}
          </FieldLabel>
          <Input
            id="title"
            placeholder="New event"
            defaultValue={invalid ? "" : "Pricing review"}
            aria-invalid={invalid || undefined}
            disabled={disabled}
          />
          {invalid ? (
            <FieldError>
              {a.icon && <RiErrorWarningFill />}
              Give the event a title.
            </FieldError>
          ) : (
            <FieldDescription>
              {a.icon && <RiInformationFill />}
              Shown on the calendar and in invites.
            </FieldDescription>
          )}
        </Field>
        <Field data-disabled={disabled || undefined}>
          <FieldLabel htmlFor="notes">Notes</FieldLabel>
          <Textarea id="notes" placeholder="Add description" disabled={disabled} />
        </Field>
        <Field orientation="horizontal" data-disabled={disabled || undefined}>
          <Switch id="all-day" disabled={disabled} />
          <FieldContent>
            <FieldLabel htmlFor="all-day">All day</FieldLabel>
            <FieldDescription>Block the whole day on your calendar.</FieldDescription>
          </FieldContent>
        </Field>
      </FieldGroup>
    );
  },
  code: (a) =>
    [
      "<Field>",
      `  <FieldLabel htmlFor="title">Title${a.required ? "<LabelAsterisk />" : ""}${a.sub ? "<LabelSub>(Optional)</LabelSub>" : ""}</FieldLabel>`,
      '  <Input id="title" placeholder="New event" />',
      `  <FieldDescription>${a.icon ? "<RiInformationFill />" : ""}Shown on the calendar and in invites.</FieldDescription>`,
      "</Field>",
    ].join("\n"),
});
