import { RadioGroup, RadioGroupItem } from "@zaped/ui/components/radio-group";
import { cn } from "@zaped/ui/lib/utils";

import { defineStory } from "../lib/story";

const slots = [
  { value: "today", label: "Today · 14:00 – 16:00" },
  { value: "friday", label: "Fri · 12:00 – 14:00" },
  { value: "saturday", label: "Sat · 13:00 – 15:00" },
];

export const radioGroupStory = defineStory({
  id: "radio-group",
  title: "Radio group",
  group: "Primitives",
  description:
    "shadcn's RadioGroup with AlignUI's radio: a soft ring that becomes a brand ring around a white dot.",
  args: {
    value: { control: "select", options: slots.map((s) => s.value), default: "today" },
    orientation: { control: "select", options: ["vertical", "horizontal"], default: "vertical" },
    status: { control: "select", options: ["enabled", "disabled"], default: "enabled" },
  },
  render: (a) => (
    <RadioGroup
      key={`${a.value}-${a.orientation}`}
      defaultValue={String(a.value)}
      disabled={a.status === "disabled"}
      className={cn(a.orientation === "horizontal" && "flex w-auto gap-6")}
    >
      {slots.map((s) => (
        <label key={s.value} className="flex cursor-pointer items-center gap-2 text-sm">
          <RadioGroupItem value={s.value} />
          {s.label}
        </label>
      ))}
    </RadioGroup>
  ),
  code: (a) =>
    [
      `<RadioGroup defaultValue="${a.value}"${a.status === "disabled" ? " disabled" : ""}>`,
      ...slots.map(
        (s) => `  <label>\n    <RadioGroupItem value="${s.value}" />\n    ${s.label}\n  </label>`,
      ),
      `</RadioGroup>`,
    ].join("\n"),
  matrix: { rows: "value", cols: "status" },
});
