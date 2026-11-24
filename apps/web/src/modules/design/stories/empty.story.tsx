import { RiAddLine, RiInbox2Line } from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@zaped/ui/components/empty";

import { defineStory } from "../lib/story";

export const emptyStory = defineStory({
  id: "empty",
  title: "Empty",
  group: "Primitives",
  description:
    "shadcn's Empty: the state for a list or day with nothing in it. An optional icon tile, a medium title, a muted line and an optional action.",
  args: {
    media: { control: "select", options: ["icon", "none"], default: "icon" },
    action: { control: "select", options: ["button", "none"], default: "button" },
    title: { control: "text", default: "No tasks yet" },
    description: { control: "text", default: "Add a task or drag one in from another list." },
  },
  render: (a) => (
    <Empty className="w-80">
      <EmptyHeader>
        {a.media === "icon" && (
          <EmptyMedia variant="icon">
            <RiInbox2Line />
          </EmptyMedia>
        )}
        <EmptyTitle>{a.title}</EmptyTitle>
        <EmptyDescription>{a.description}</EmptyDescription>
      </EmptyHeader>
      {a.action === "button" && (
        <EmptyContent>
          <Button size="sm">
            <RiAddLine data-icon="inline-start" />
            New task
          </Button>
        </EmptyContent>
      )}
    </Empty>
  ),
  code: (a) =>
    [
      "<Empty>",
      "  <EmptyHeader>",
      a.media === "icon" &&
        '    <EmptyMedia variant="icon">\n      <RiInbox2Line />\n    </EmptyMedia>',
      `    <EmptyTitle>${a.title}</EmptyTitle>`,
      `    <EmptyDescription>${a.description}</EmptyDescription>`,
      "  </EmptyHeader>",
      a.action === "button" &&
        '  <EmptyContent>\n    <Button size="sm"><RiAddLine data-icon="inline-start" />New task</Button>\n  </EmptyContent>',
      "</Empty>",
    ]
      .filter(Boolean)
      .join("\n"),
  matrix: { rows: "media", cols: "action" },
});
