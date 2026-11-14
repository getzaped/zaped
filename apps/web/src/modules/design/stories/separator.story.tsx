import {
  RiAddLine,
  RiLayoutLeft2Line,
  RiSearch2Line,
  RiSettings3Line,
  RiSparkling2Fill,
} from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import { Separator } from "@zaped/ui/components/separator";

import { defineStory, type Args } from "../lib/story";

type Variant = NonNullable<Parameters<typeof Separator>[0]["variant"]>;

const labels: Partial<Record<Variant, string>> = {
  "line-text": "OR",
  text: "Today",
  "solid-text": "Overdue",
};

function Variants({ a }: { a: Args }) {
  const variant = a.variant as Variant;
  return (
    <div className="flex w-72 flex-col rounded-2xl bg-background p-1.5 text-sm shadow-md inset-ring inset-ring-border">
      <div className="px-2 py-2 font-medium">Alex Morgan</div>
      <Separator variant={variant}>
        {variant === "content" ? (
          <Button variant="outline" size="xs">
            Show more
          </Button>
        ) : (
          labels[variant]
        )}
      </Separator>
      <div className="rounded-md px-2 py-2 text-muted-foreground">Switch workspace</div>
      <div className="rounded-md px-2 py-2 text-muted-foreground">Settings</div>
    </div>
  );
}

export const separatorStory = defineStory({
  id: "separator",
  title: "Separator",
  group: "Primitives",
  description:
    "shadcn's Separator: a 1px border-coloured line, horizontal between rows or vertical between toolbar groups. Variants add spacing, a label or content in the middle, or a section heading.",
  args: {
    variant: {
      control: "select",
      options: ["line", "line-spacing", "line-text", "content", "text", "solid-text"],
      default: "line",
    },
    orientation: { control: "select", options: ["horizontal", "vertical"], default: "horizontal" },
  },
  render: (a) =>
    a.variant === "line" && a.orientation === "vertical" ? (
      <div className="flex h-11 items-center gap-0.5 rounded-xl bg-background p-1 shadow-md inset-ring inset-ring-border">
        <Button variant="ghost" size="icon" aria-label="Search">
          <RiSearch2Line />
        </Button>
        <Button variant="ghost" size="icon" aria-label="New">
          <RiAddLine />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Layout">
          <RiLayoutLeft2Line />
        </Button>
        <Button variant="ghost" color="brand" size="icon" aria-label="Ask">
          <RiSparkling2Fill />
        </Button>
        <Separator orientation="vertical" className="mx-1 my-2.5" />
        <Button variant="ghost" size="icon" aria-label="Settings">
          <RiSettings3Line />
        </Button>
      </div>
    ) : (
      <Variants a={a} />
    ),
  code: (a) => {
    const variant = a.variant as Variant;
    if (variant === "line")
      return a.orientation === "vertical"
        ? `<Separator orientation="vertical" />`
        : `<Separator />`;
    const child =
      variant === "content"
        ? '<Button variant="outline" size="xs">Show more</Button>'
        : labels[variant];
    return child
      ? `<Separator variant="${variant}">${child}</Separator>`
      : `<Separator variant="${variant}" />`;
  },
});
