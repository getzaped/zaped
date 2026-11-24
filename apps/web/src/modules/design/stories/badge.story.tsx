import { RiSparkling2Fill } from "@remixicon/react";
import { Badge, BadgeDot } from "@zaped/ui/components/badge";

import { defineStory, type Args } from "../lib/story";

type BadgeProps = Parameters<typeof Badge>[0];

const colors = [
  "gray",
  "blue",
  "orange",
  "red",
  "green",
  "yellow",
  "purple",
  "sky",
  "pink",
  "teal",
] as const;

const props = (a: Args) => ({
  variant: a.variant as BadgeProps["variant"],
  color: a.color as BadgeProps["color"],
  size: a.size as BadgeProps["size"],
  square: Boolean(a.square),
  disabled: Boolean(a.disabled),
});

export const badgeStory = defineStory({
  id: "badge",
  title: "Badge",
  group: "Primitives",
  description:
    "shadcn's Badge with our looks: default (filled), secondary (tinted) and outline, in ten colours. Purple is for AI only. square fits counts.",
  args: {
    variant: {
      control: "select",
      options: ["default", "secondary", "outline"],
      default: "default",
    },
    color: { control: "select", options: colors, default: "gray" },
    size: { control: "select", options: ["sm", "default"], default: "default" },
    label: { control: "text", default: "Badge" },
    icon: { control: "boolean", default: false },
    dot: { control: "boolean", default: false },
    square: { control: "boolean", default: false },
    disabled: { control: "boolean", default: false },
  },
  render: (a) => (
    <Badge {...props(a)}>
      {a.dot && <BadgeDot />}
      {a.icon && <RiSparkling2Fill data-icon="inline-start" />}
      {a.label}
    </Badge>
  ),
  code: (a) => {
    const p = props(a);
    const attrs = [
      p.variant !== "default" && `variant="${p.variant}"`,
      p.color !== "gray" && `color="${p.color}"`,
      p.size !== "sm" && `size="${p.size}"`,
      p.square && "square",
      p.disabled && "disabled",
    ].filter(Boolean);
    const children = [a.dot && "<BadgeDot />", a.icon && "<RiSparkling2Fill />", a.label].filter(
      Boolean,
    );
    return `<Badge${attrs.length ? " " + attrs.join(" ") : ""}>${children.join("")}</Badge>`;
  },
  matrix: { rows: "color", cols: "variant" },
});
