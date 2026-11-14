import { ColorPicker } from "@zaped/ui/components/color-picker";
import { ColorSwatches } from "@zaped/ui/components/color-swatches";
import { useState } from "react";

import { defineStory } from "../lib/story";

const DEFAULTS = [
  "#335cff",
  "#47c2ff",
  "#22d3bb",
  "#1fc16b",
  "#f6b51e",
  "#fa7319",
  "#fb3748",
  "#fb4ba3",
  "#7d52f4",
  "#7b7b7b",
];

function SwatchesDemo({ start }: { start: string }) {
  const [color, setColor] = useState(start);
  return (
    <div className="flex flex-col gap-3">
      <ColorSwatches value={color} onValueChange={setColor} colors={DEFAULTS} />
      <span className="font-mono text-xs text-muted-foreground uppercase">{color}</span>
    </div>
  );
}

function PickerDemo({ start }: { start: string }) {
  const [color, setColor] = useState(start);
  return (
    <div className="rounded-2xl bg-popover p-3 shadow-md inset-ring inset-ring-border">
      <ColorPicker value={color} onValueChange={setColor} />
    </div>
  );
}

export const colorSwatchesStory = defineStory({
  id: "color-swatches",
  title: "Colour swatches",
  group: "Molecules",
  description:
    "Pick a colour from a few defaults, or open the custom swatch for the full picker. The value is always a hex string; the caller supplies the defaults.",
  args: {
    start: { control: "select", options: ["preset", "custom"], default: "preset" },
  },
  render: (a) => (
    <SwatchesDemo key={String(a.start)} start={a.start === "custom" ? "#8b5cf6" : "#335cff"} />
  ),
  code: () =>
    "<ColorSwatches value={color} onValueChange={setColor} colors={LIST_DEFAULT_COLORS} />",
});

export const colorPickerStory = defineStory({
  id: "color-picker",
  title: "Colour picker",
  group: "Molecules",
  description:
    "Saturation and brightness on the area, hue on the slider, or type hex, rgb(), hsl() or oklch(). Arrow keys move the thumbs, Shift takes bigger steps. The eyedropper shows where the browser supports it.",
  args: {},
  render: () => <PickerDemo start="#335cff" />,
  code: () => "<ColorPicker value={color} onValueChange={setColor} />",
});
