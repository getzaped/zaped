import { RiSearch2Line } from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import { Checkbox } from "@zaped/ui/components/checkbox";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@zaped/ui/components/input-group";
import { Kbd } from "@zaped/ui/components/kbd";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@zaped/ui/components/popover";

import { defineStory } from "../lib/story";

const calendars = [
  { name: "Work", color: "bg-blue-base", on: true },
  { name: "Meetings", color: "bg-orange-base", on: true },
  { name: "Personal", color: "bg-pink-base", on: true },
  { name: "Health", color: "bg-green-base", on: false },
];

export const popoverStory = defineStory({
  id: "popover",
  title: "Popover",
  group: "Primitives",
  description:
    "shadcn's Popover with our surface: a white card, 16px radius, soft ring and shadow, and an arrow pointing at the trigger. Default padding is 20px; compact pops pass p-2.",
  args: {
    content: { control: "select", options: ["calendars", "text"], default: "calendars" },
    side: { control: "select", options: ["bottom", "top", "right", "left"], default: "bottom" },
    align: { control: "select", options: ["start", "center", "end"], default: "start" },
    arrow: { control: "boolean", default: true },
    close: { control: "boolean", default: false },
  },
  render: (a, theme) => (
    <div className="flex h-96 items-start">
      <Popover key={`${a.content}-${a.side}-${a.align}`} defaultOpen>
        <PopoverTrigger render={<Button variant="outline" size="sm" />}>6 calendars</PopoverTrigger>
        {a.content === "calendars" ? (
          <PopoverContent
            side={a.side as "bottom"}
            align={a.align as "start"}
            showArrow={Boolean(a.arrow)}
            className={`${theme} flex w-72 flex-col gap-1 p-2`}
          >
            <InputGroup>
              <InputGroupInput placeholder="Filter 6 calendars…" />
              <InputGroupAddon>
                <RiSearch2Line />
              </InputGroupAddon>
              <InputGroupAddon align="inline-end">
                <Kbd>C</Kbd>
              </InputGroupAddon>
            </InputGroup>
            <div className="px-2 pt-2 pb-1 text-xs text-subtle-foreground">alex@acme.co</div>
            {calendars.map((c) => (
              <label
                key={c.name}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-muted"
              >
                <Checkbox defaultChecked={c.on} />
                <span className={`size-2 rounded-full ${c.color}`} />
                {c.name}
              </label>
            ))}
          </PopoverContent>
        ) : (
          <PopoverContent
            side={a.side as "bottom"}
            align={a.align as "start"}
            showArrow={Boolean(a.arrow)}
            className={`${theme} flex w-80 flex-col gap-3`}
          >
            {a.close && <PopoverClose />}
            <PopoverHeader className="pr-8">
              <PopoverTitle>Share availability</PopoverTitle>
              <PopoverDescription>
                Send a link with your free slots this week. People pick one and it lands on your
                calendar.
              </PopoverDescription>
            </PopoverHeader>
            <Button size="sm" className="self-start">
              Copy link
            </Button>
          </PopoverContent>
        )}
      </Popover>
    </div>
  ),
  code: (a) =>
    [
      "<Popover>",
      '  <PopoverTrigger render={<Button variant="outline" size="sm" />}>6 calendars</PopoverTrigger>',
      `  <PopoverContent align="start"${a.arrow ? "" : " showArrow={false}"} className="w-72 p-2">`,
      ...(a.close ? ["    <PopoverClose />"] : []),
      "    …",
      "  </PopoverContent>",
      "</Popover>",
    ].join("\n"),
});
