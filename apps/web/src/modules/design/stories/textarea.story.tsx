import { InputGroup, InputGroupAddon, InputGroupTextarea } from "@zaped/ui/components/input-group";
import { Textarea, TextareaCounter } from "@zaped/ui/components/textarea";
import { useState } from "react";

import { defineStory, type Args } from "../lib/story";

const max = 200;

function Counted({ a }: { a: Args }) {
  const [value, setValue] = useState("");
  return (
    <InputGroup className="w-80">
      <InputGroupTextarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={String(a.placeholder)}
        disabled={a.state === "disabled"}
        aria-invalid={a.state === "invalid" || undefined}
        resizable={Boolean(a.resizable)}
      />
      <InputGroupAddon align="block-end" className="justify-end">
        <TextareaCounter current={value.length} max={max} />
      </InputGroupAddon>
    </InputGroup>
  );
}

export const textareaStory = defineStory({
  id: "textarea",
  title: "Textarea",
  group: "Primitives",
  description:
    "shadcn's Textarea with our field states. It grows with its content; resizable adds a drag handle, and a counter goes in an InputGroup footer.",
  args: {
    state: { control: "select", options: ["default", "invalid", "disabled"], default: "default" },
    placeholder: { control: "text", default: "Add description" },
    resizable: { control: "boolean", default: false },
    counter: { control: "boolean", default: false },
  },
  render: (a) =>
    a.counter ? (
      <Counted key={String(a.state)} a={a} />
    ) : (
      <Textarea
        key={String(a.state)}
        className="w-80"
        placeholder={String(a.placeholder)}
        disabled={a.state === "disabled"}
        aria-invalid={a.state === "invalid" || undefined}
        resizable={Boolean(a.resizable)}
      />
    ),
  code: (a) => {
    const attrs = [
      `placeholder="${a.placeholder}"`,
      a.state === "invalid" && "aria-invalid",
      a.state === "disabled" && "disabled",
      a.resizable && "resizable",
    ]
      .filter(Boolean)
      .join(" ");
    if (!a.counter) return `<Textarea ${attrs} />`;
    return [
      "<InputGroup>",
      `  <InputGroupTextarea ${attrs} value={value} onChange={…} />`,
      '  <InputGroupAddon align="block-end" className="justify-end">',
      `    <TextareaCounter current={value.length} max={${max}} />`,
      "  </InputGroupAddon>",
      "</InputGroup>",
    ].join("\n");
  },
  matrix: { rows: "state", cols: "placeholder" },
});
