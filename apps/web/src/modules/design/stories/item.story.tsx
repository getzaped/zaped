import { RiCalendar2Line, RiMore2Fill, RiTimeLine } from "@remixicon/react";
import { Avatar, AvatarFallback } from "@zaped/ui/components/avatar";
import { Button } from "@zaped/ui/components/button";
import { Checkbox } from "@zaped/ui/components/checkbox";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@zaped/ui/components/item";

import { defineStory, type Args } from "../lib/story";

type ItemProps = Parameters<typeof Item>[0];

function Media({ media }: { media: string }) {
  if (media === "checkbox")
    return (
      <ItemMedia>
        <Checkbox aria-label="Done" />
      </ItemMedia>
    );
  if (media === "icon")
    return (
      <ItemMedia variant="icon">
        <RiCalendar2Line />
      </ItemMedia>
    );
  if (media === "avatar")
    return (
      <ItemMedia>
        <Avatar size="sm" color="sky">
          <AvatarFallback>AM</AvatarFallback>
        </Avatar>
      </ItemMedia>
    );
  return null;
}

function Row({ a }: { a: Args }) {
  return (
    <Item
      className="w-80"
      variant={a.variant as ItemProps["variant"]}
      size={a.size as ItemProps["size"]}
    >
      <Media media={String(a.media)} />
      <ItemContent>
        <ItemTitle>{a.title}</ItemTitle>
        {a.description && (
          <ItemDescription>
            <span className="inline-flex items-center gap-1">
              <RiTimeLine />
              10:00
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-2 rounded-xs bg-blue-base" />
              Work
            </span>
          </ItemDescription>
        )}
      </ItemContent>
      {a.actions && (
        <ItemActions>
          <Button variant="ghost" size="icon-xs" aria-label="More">
            <RiMore2Fill />
          </Button>
        </ItemActions>
      )}
    </Item>
  );
}

export const itemStory = defineStory({
  id: "item",
  title: "Item",
  group: "Primitives",
  description:
    "shadcn's Item: the row behind tasks, calendars and settings. Media on the left, a medium title with a muted meta line, and actions on the right.",
  args: {
    variant: { control: "select", options: ["default", "outline", "muted"], default: "default" },
    size: { control: "select", options: ["default", "sm"], default: "default" },
    media: {
      control: "select",
      options: ["checkbox", "icon", "avatar", "none"],
      default: "checkbox",
    },
    title: { control: "text", default: "Review pricing page copy" },
    description: { control: "boolean", default: true },
    actions: { control: "boolean", default: true },
  },
  render: (a) => <Row a={a} />,
  code: (a) => {
    const attrs = [
      a.variant !== "default" && `variant="${a.variant}"`,
      a.size !== "default" && `size="${a.size}"`,
    ].filter(Boolean);
    const media = {
      checkbox: "  <ItemMedia>\n    <Checkbox />\n  </ItemMedia>",
      icon: '  <ItemMedia variant="icon">\n    <RiCalendar2Line />\n  </ItemMedia>',
      avatar: '  <ItemMedia>\n    <Avatar size="sm">…</Avatar>\n  </ItemMedia>',
      none: "",
    }[String(a.media)];
    return [
      `<Item${attrs.length ? " " + attrs.join(" ") : ""}>`,
      media,
      "  <ItemContent>",
      `    <ItemTitle>${a.title}</ItemTitle>`,
      a.description && "    <ItemDescription>…</ItemDescription>",
      "  </ItemContent>",
      a.actions && "  <ItemActions>…</ItemActions>",
      "</Item>",
    ]
      .filter(Boolean)
      .join("\n");
  },
  matrix: { rows: "variant", cols: "size" },
});
