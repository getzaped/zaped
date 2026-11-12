import {
  RiAddLine,
  RiLayoutLeft2Line,
  RiSearch2Line,
  RiSettings3Line,
  RiSparkling2Fill,
} from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import { Kbd } from "@zaped/ui/components/kbd";
import { Separator } from "@zaped/ui/components/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@zaped/ui/components/tooltip";

import { defineStory } from "../lib/story";

type Side = "top" | "bottom" | "left" | "right";

const tools = [
  { label: "Search", key: "⌘K", Icon: RiSearch2Line, color: "neutral" },
  { label: "New", key: "N", Icon: RiAddLine, color: "neutral" },
  { label: "Change layout", key: "⌥2", Icon: RiLayoutLeft2Line, color: "neutral" },
  { label: "Ask zaped", key: "⌘J", Icon: RiSparkling2Fill, color: "brand" },
] as const;

export const tooltipStory = defineStory({
  id: "tooltip",
  title: "Tooltip",
  group: "Primitives",
  description:
    "shadcn's Tooltip with AlignUI's dark bubble: it inverts with the theme and fits a Kbd for the shortcut. Hover the other toolbar buttons.",
  args: {
    side: { control: "select", options: ["top", "bottom", "left", "right"], default: "top" },
    kbd: { control: "boolean", default: true },
  },
  render: (a, theme) => (
    <div className="flex h-36 items-end">
      <div className="flex h-11 items-center gap-0.5 rounded-xl bg-background p-1 shadow-md inset-ring inset-ring-border">
        {tools.map(({ label, key, Icon, color }, i) => (
          <Tooltip key={`${label}-${a.side}`} defaultOpen={i === 0}>
            <TooltipTrigger
              render={<Button variant="ghost" color={color} size="icon" aria-label={label} />}
            >
              <Icon />
            </TooltipTrigger>
            <TooltipContent side={a.side as Side} className={theme}>
              {label}
              {a.kbd && <Kbd>{key}</Kbd>}
            </TooltipContent>
          </Tooltip>
        ))}
        <Separator orientation="vertical" className="mx-1 my-2.5" />
        <Button variant="ghost" size="icon" aria-label="Settings">
          <RiSettings3Line />
        </Button>
      </div>
    </div>
  ),
  code: (a) =>
    [
      "<Tooltip>",
      '  <TooltipTrigger render={<Button variant="ghost" size="icon" aria-label="Search" />}>',
      "    <RiSearch2Line />",
      "  </TooltipTrigger>",
      `  <TooltipContent${a.side !== "top" ? ` side="${a.side}"` : ""}>`,
      `    Search${a.kbd ? "\n    <Kbd>⌘K</Kbd>" : ""}`,
      "  </TooltipContent>",
      "</Tooltip>",
    ].join("\n"),
});
