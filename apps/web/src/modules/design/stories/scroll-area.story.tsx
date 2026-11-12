import { Checkbox } from "@zaped/ui/components/checkbox";
import { Item, ItemContent, ItemGroup, ItemMedia, ItemTitle } from "@zaped/ui/components/item";
import { ScrollArea } from "@zaped/ui/components/scroll-area";

import { defineStory } from "../lib/story";

const tasks = [
  "Review pricing page copy",
  "Reply to design feedback",
  "Book flights for offsite",
  "Draft Q3 roadmap",
  "1:1 notes for Sam",
  "Fix calendar sync bug",
  "Order new monitor",
  "Prep demo for Friday",
  "Update onboarding email",
  "Call the dentist",
  "Read the research summary",
  "Plan sprint goals",
  "Clean up old branches",
  "Send invoice to Acme",
  "Water the plants",
  "Renew domain",
  "Write release notes",
  "Check analytics dashboard",
];

const days = [
  "Mon 10",
  "Tue 11",
  "Wed 12",
  "Thu 13",
  "Fri 14",
  "Sat 15",
  "Sun 16",
  "Mon 17",
  "Tue 18",
  "Wed 19",
  "Thu 20",
  "Fri 21",
];

export const scrollAreaStory = defineStory({
  id: "scroll-area",
  title: "Scroll area",
  group: "Primitives",
  description:
    "shadcn's ScrollArea: a thin rounded thumb that shows while you hover or scroll. fade softens the edges that have more content past them.",
  args: {
    orientation: { control: "select", options: ["vertical", "horizontal"], default: "vertical" },
    fade: { control: "boolean", default: true },
  },
  render: (a) =>
    a.orientation === "horizontal" ? (
      <ScrollArea orientation="horizontal" fade={Boolean(a.fade)} className="w-80">
        <div className="flex w-max gap-1 p-1">
          {days.map((d, i) => (
            <div
              key={d}
              className={
                i === 2
                  ? "rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"
                  : "rounded-lg px-3 py-1.5 text-sm text-muted-foreground"
              }
            >
              {d}
            </div>
          ))}
        </div>
      </ScrollArea>
    ) : (
      <ScrollArea fade={Boolean(a.fade)} className="h-75 w-80">
        <ItemGroup className="gap-0 p-1">
          {tasks.map((t, i) => (
            <Item key={t} size="sm">
              <ItemMedia>
                <Checkbox defaultChecked={i < 2} aria-label="Done" />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{t}</ItemTitle>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
      </ScrollArea>
    ),
  code: (a) =>
    a.orientation === "horizontal"
      ? `<ScrollArea orientation="horizontal"${a.fade ? " fade" : ""} className="w-80">\n  <div className="flex w-max">…</div>\n</ScrollArea>`
      : `<ScrollArea${a.fade ? " fade" : ""} className="h-75">\n  <ItemGroup>…</ItemGroup>\n</ScrollArea>`,
});
