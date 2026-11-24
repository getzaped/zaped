import { RiCalendar2Line, RiLayoutLeft2Line, RiListCheck3 } from "@remixicon/react";
import { ToggleGroup, ToggleGroupItem } from "@zaped/ui/components/toggle-group";

import { defineStory } from "../lib/story";

const layouts = [
  { value: "tasks", label: "Tasks", Icon: RiListCheck3, icon: "RiListCheck3" },
  { value: "split", label: "Split", Icon: RiLayoutLeft2Line, icon: "RiLayoutLeft2Line" },
  { value: "calendar", label: "Calendar", Icon: RiCalendar2Line, icon: "RiCalendar2Line" },
];

export const toggleGroupStory = defineStory({
  id: "toggle-group",
  title: "Toggle group",
  group: "Primitives",
  description:
    "shadcn's Toggle and ToggleGroup with our button group: white bordered items, grey when selected. Joined by default; spacing separates them.",
  args: {
    size: { control: "select", options: ["sm", "default", "lg"], default: "lg" },
    spacing: { control: "select", options: ["0", "1", "2"], default: "0" },
    type: { control: "select", options: ["single", "multiple"], default: "single" },
    iconsOnly: { control: "boolean", default: false },
    disabled: { control: "boolean", default: false },
  },
  render: (a) => (
    <ToggleGroup
      key={`${a.type}`}
      size={a.size as "sm" | "default" | "lg"}
      spacing={Number(a.spacing)}
      multiple={a.type === "multiple"}
      defaultValue={["split"]}
    >
      {layouts.map(({ value, label, Icon }, i) => (
        <ToggleGroupItem
          key={value}
          value={value}
          aria-label={label}
          disabled={Boolean(a.disabled) && i === layouts.length - 1}
        >
          <Icon data-icon="inline-start" />
          {!a.iconsOnly && label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  ),
  code: (a) => {
    const attrs = [
      a.size !== "lg" && `size="${a.size}"`,
      a.spacing !== "0" && `spacing={${a.spacing}}`,
      a.type === "multiple" && "multiple",
      `defaultValue={["split"]}`,
    ].filter(Boolean);
    return [
      `<ToggleGroup ${attrs.join(" ")}>`,
      ...layouts.map(
        ({ value, label, icon }) =>
          `  <ToggleGroupItem value="${value}"><${icon} />${a.iconsOnly ? "" : label}</ToggleGroupItem>`,
      ),
      "</ToggleGroup>",
    ].join("\n");
  },
  matrix: { rows: "spacing", cols: "size" },
});
