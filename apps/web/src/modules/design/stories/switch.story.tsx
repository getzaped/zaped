import { Switch } from "@zaped/ui/components/switch";

import { defineStory } from "../lib/story";

export const switchStory = defineStory({
  id: "switch",
  title: "Switch",
  group: "Primitives",
  description:
    "shadcn's Switch with AlignUI's look: a soft track that turns brand blue, and a white thumb with a small hole.",
  args: {
    size: { control: "select", options: ["sm", "default"], default: "default" },
    state: { control: "select", options: ["off", "on"], default: "on" },
    status: { control: "select", options: ["enabled", "disabled"], default: "enabled" },
    label: { control: "text", default: "All day" },
  },
  render: (a) => (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <Switch
        key={`${a.state}-${a.status}`}
        size={a.size as "sm" | "default"}
        defaultChecked={a.state === "on"}
        disabled={a.status === "disabled"}
      />
      {a.label}
    </label>
  ),
  code: (a) => {
    const attrs = [
      a.size !== "default" && `size="${a.size}"`,
      a.state === "on" && "defaultChecked",
      a.status === "disabled" && "disabled",
    ].filter(Boolean);
    return `<label>\n  <Switch${attrs.length ? " " + attrs.join(" ") : ""} />\n  ${a.label}\n</label>`;
  },
  matrix: { rows: "state", cols: "status" },
});
