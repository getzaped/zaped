import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import { ButtonGroup, ButtonGroupText } from "@zaped/ui/components/button-group";

import { defineStory } from "../lib/story";

const codes = {
  pager: [
    "<ButtonGroup>",
    '  <Button variant="outline" size="icon-sm" aria-label="Previous week"><RiArrowLeftSLine /></Button>',
    '  <Button variant="outline" size="sm">Today</Button>',
    '  <Button variant="outline" size="icon-sm" aria-label="Next week"><RiArrowRightSLine /></Button>',
    "</ButtonGroup>",
  ],
  calendars: [
    "<ButtonGroup>",
    '  <Button variant="outline" size="sm">6 calendars</Button>',
    '  <Button variant="outline" size="sm">Meet</Button>',
    '  <Button variant="outline" size="sm">Share</Button>',
    "</ButtonGroup>",
  ],
  text: [
    "<ButtonGroup>",
    "  <ButtonGroupText>W46</ButtonGroupText>",
    '  <Button variant="outline" size="sm">Today</Button>',
    "</ButtonGroup>",
  ],
};

export const buttonGroupStory = defineStory({
  id: "button-group",
  title: "Button group",
  group: "Primitives",
  description:
    "shadcn's ButtonGroup: joined buttons that read as one control, like the week pager and the calendars pill. Inner corners are squared and rings overlap into single dividers.",
  args: {
    example: { control: "select", options: ["pager", "calendars", "text"], default: "pager" },
    orientation: { control: "select", options: ["horizontal", "vertical"], default: "horizontal" },
  },
  render: (a) => {
    const orientation = a.orientation as "horizontal" | "vertical";
    if (a.example === "calendars")
      return (
        <ButtonGroup orientation={orientation}>
          <Button variant="outline" size="sm">
            <span className="flex">
              <span className="size-2.5 rounded-full bg-blue-base ring-2 ring-background" />
              <span className="-ml-1 size-2.5 rounded-full bg-orange-base ring-2 ring-background" />
              <span className="-ml-1 size-2.5 rounded-full bg-pink-base ring-2 ring-background" />
            </span>
            6 calendars
          </Button>
          <Button variant="outline" size="sm">
            Meet
          </Button>
          <Button variant="outline" size="sm">
            Share
          </Button>
        </ButtonGroup>
      );
    if (a.example === "text")
      return (
        <ButtonGroup orientation={orientation}>
          <ButtonGroupText>W46</ButtonGroupText>
          <Button variant="outline" size="sm">
            Today
          </Button>
        </ButtonGroup>
      );
    return (
      <ButtonGroup orientation={orientation}>
        <Button variant="outline" size="icon-sm" aria-label="Previous week">
          <RiArrowLeftSLine />
        </Button>
        <Button variant="outline" size="sm">
          Today
        </Button>
        <Button variant="outline" size="icon-sm" aria-label="Next week">
          <RiArrowRightSLine />
        </Button>
      </ButtonGroup>
    );
  },
  code: (a) => codes[a.example as keyof typeof codes].join("\n"),
  matrix: { rows: "example", cols: "orientation" },
});
