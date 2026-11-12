import { RiAddLine } from "@remixicon/react";
import { Button, type ButtonProps } from "@zaped/ui/components/button";
import { Kbd } from "@zaped/ui/components/kbd";

import { defineStory, type Args } from "../lib/story";

const variants = ["default", "secondary", "outline", "ghost", "link"] as const;
const colors = ["neutral", "brand", "destructive"] as const;
const sizes = ["xs", "sm", "default", "lg"] as const;
const iconSize = { xs: "icon-xs", sm: "icon-sm", default: "icon", lg: "icon-lg" } as const;

function props(a: Args) {
  const size = a.size as (typeof sizes)[number];
  return {
    variant: a.variant as ButtonProps["variant"],
    color: a.color as ButtonProps["color"],
    size: (a.icon === "only" ? iconSize[size] : size) as ButtonProps["size"],
    fancy: Boolean(a.fancy),
    disabled: Boolean(a.disabled),
  };
}

export const buttonStory = defineStory({
  id: "button",
  title: "Button",
  group: "Primitives",
  description:
    "AlignUI's Button and FancyButton under shadcn's names. variant is the style (default = filled, secondary = lighter, outline = stroke), color is neutral, brand or destructive. fancy works on default and on neutral outline (AlignUI's basic); use it at most once per view.",
  args: {
    variant: { control: "select", options: variants, default: "default" },
    color: { control: "select", options: colors, default: "neutral" },
    size: { control: "select", options: sizes, default: "default" },
    icon: { control: "select", options: ["none", "leading", "only"], default: "leading" },
    label: { control: "text", default: "New event" },
    kbd: { control: "boolean", default: false },
    fancy: { control: "boolean", default: false },
    disabled: { control: "boolean", default: false },
  },
  render: (a) => (
    <Button {...props(a)} aria-label={a.icon === "only" ? String(a.label) : undefined}>
      {a.icon !== "none" && <RiAddLine />}
      {a.icon !== "only" && a.label}
      {a.icon !== "only" && a.kbd && <Kbd>N</Kbd>}
    </Button>
  ),
  code: (a) => {
    const p = props(a);
    const attrs = [
      p.variant !== "default" && `variant="${p.variant}"`,
      p.color !== "neutral" && `color="${p.color}"`,
      p.size !== "default" && `size="${p.size}"`,
      p.fancy && "fancy",
      p.disabled && "disabled",
      a.icon === "only" && `aria-label="${a.label}"`,
    ].filter(Boolean);
    const children = [
      a.icon !== "none" && "<RiAddLine />",
      a.icon !== "only" && a.label,
      a.icon !== "only" && a.kbd && "<Kbd>N</Kbd>",
    ].filter(Boolean);
    return `<Button${attrs.length ? " " + attrs.join(" ") : ""}>\n${children.map((c) => `  ${c}`).join("\n")}\n</Button>`;
  },
  matrix: { rows: "variant", cols: "color" },
});
