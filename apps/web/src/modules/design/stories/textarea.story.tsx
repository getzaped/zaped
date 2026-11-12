import { Textarea } from "@zaped/ui/components/textarea";

import { defineStory } from "../lib/story";

export const textareaStory = defineStory({
  id: "textarea",
  title: "Textarea",
  group: "Primitives",
  description:
    "shadcn's Textarea with AlignUI's field states. It grows with its content and has no resize handle.",
  args: {
    state: { control: "select", options: ["default", "invalid", "disabled"], default: "default" },
    placeholder: { control: "text", default: "Add description" },
  },
  render: (a) => (
    <Textarea
      key={String(a.state)}
      className="w-80"
      placeholder={String(a.placeholder)}
      disabled={a.state === "disabled"}
      aria-invalid={a.state === "invalid" || undefined}
    />
  ),
  code: (a) =>
    `<Textarea placeholder="${a.placeholder}"${a.state === "invalid" ? " aria-invalid" : ""}${a.state === "disabled" ? " disabled" : ""} />`,
});
