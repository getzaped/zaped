import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@zaped/ui/components/field";
import { Input } from "@zaped/ui/components/input";
import { Switch } from "@zaped/ui/components/switch";
import { Textarea } from "@zaped/ui/components/textarea";

import { defineStory } from "../lib/story";

export const fieldStory = defineStory({
  id: "field",
  title: "Field",
  group: "Primitives",
  description:
    "shadcn's Field parts with AlignUI's label and hint: a medium label, 4px to the control, a muted hint or a red error below.",
  args: {
    state: { control: "select", options: ["default", "invalid", "disabled"], default: "default" },
  },
  render: (a) => {
    const invalid = a.state === "invalid";
    const disabled = a.state === "disabled";
    return (
      <FieldGroup key={String(a.state)} className="w-80">
        <Field data-invalid={invalid || undefined} data-disabled={disabled || undefined}>
          <FieldLabel htmlFor="title">Title</FieldLabel>
          <Input
            id="title"
            placeholder="New event"
            defaultValue={invalid ? "" : "Pricing review"}
            aria-invalid={invalid || undefined}
            disabled={disabled}
          />
          {invalid ? (
            <FieldError>Give the event a title.</FieldError>
          ) : (
            <FieldDescription>Shown on the calendar and in invites.</FieldDescription>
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
  code: () =>
    [
      "<Field>",
      '  <FieldLabel htmlFor="title">Title</FieldLabel>',
      '  <Input id="title" placeholder="New event" />',
      "  <FieldDescription>Shown on the calendar and in invites.</FieldDescription>",
      "</Field>",
    ].join("\n"),
});
