import { Checkbox } from "@zaped/ui/components/checkbox";

import { defineStory } from "../lib/story";

export const checkboxStory = defineStory({
  id: "checkbox",
  title: "Checkbox",
  group: "Primitives",
  description:
    "shadcn's Checkbox with AlignUI's look: a soft ring around a white face, filling brand blue when checked.",
  args: {
    state: {
      control: "select",
      options: ["unchecked", "checked", "indeterminate"],
      default: "checked",
    },
    status: { control: "select", options: ["enabled", "disabled"], default: "enabled" },
    label: { control: "text", default: "Show weekends" },
  },
  render: (a) => (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <Checkbox
        key={`${a.state}-${a.status}`}
        defaultChecked={a.state === "checked"}
        indeterminate={a.state === "indeterminate"}
        disabled={a.status === "disabled"}
      />
      {a.label}
    </label>
  ),
  code: (a) => {
    const attrs = [
      a.state === "checked" && "defaultChecked",
      a.state === "indeterminate" && "indeterminate",
      a.status === "disabled" && "disabled",
    ].filter(Boolean);
    return `<label>\n  <Checkbox${attrs.length ? " " + attrs.join(" ") : ""} />\n  ${a.label}\n</label>`;
  },
  matrix: { rows: "state", cols: "status" },
});
