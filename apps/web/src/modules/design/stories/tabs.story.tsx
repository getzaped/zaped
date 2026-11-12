import { RiCalendar2Line, RiCalendarScheduleLine, RiListCheck3, RiSunLine } from "@remixicon/react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  TabsTriggerArrow,
} from "@zaped/ui/components/tabs";
import { cn } from "@zaped/ui/lib/utils";

import { defineStory, type Args } from "../lib/story";

const tabs = [
  { value: "day", label: "Day", Icon: RiSunLine, icon: "RiSunLine" },
  { value: "week", label: "Week", Icon: RiCalendar2Line, icon: "RiCalendar2Line" },
  { value: "month", label: "Month", Icon: RiCalendarScheduleLine, icon: "RiCalendarScheduleLine" },
  { value: "agenda", label: "Agenda", Icon: RiListCheck3, icon: "RiListCheck3" },
];

const shown = (a: Args) => tabs.slice(0, Number(a.count));

export const tabsStory = defineStory({
  id: "tabs",
  title: "Tabs",
  group: "Primitives",
  description:
    "shadcn's Tabs. default is a segmented control with a sliding pill, line is a tab menu with a sliding brand underline. Vertical line is a side menu with a grey active row and an optional arrow.",
  args: {
    variant: { control: "select", options: ["default", "line"], default: "default" },
    orientation: { control: "select", options: ["horizontal", "vertical"], default: "horizontal" },
    width: { control: "select", options: ["fit", "full"], default: "fit" },
    count: { control: "select", options: ["2", "3", "4"], default: "3" },
    icons: { control: "boolean", default: false },
    arrow: { control: "boolean", default: true },
    disabled: { control: "boolean", default: false },
  },
  render: (a) => {
    const items = shown(a);
    const menu = a.variant === "line" && a.orientation === "vertical";
    return (
      <Tabs
        key={`${a.variant}-${a.orientation}`}
        defaultValue="week"
        orientation={a.orientation as "horizontal" | "vertical"}
        className={cn(a.width === "full" ? "w-full max-w-md" : "w-fit", "data-vertical:flex-row")}
      >
        <TabsList
          variant={a.variant as "default" | "line"}
          className={cn(a.width === "full" && "w-full", menu && "w-56")}
        >
          {items.map(({ value, label, Icon }, i) => (
            <TabsTrigger
              key={value}
              value={value}
              disabled={Boolean(a.disabled) && i === items.length - 1}
            >
              {a.icons && <Icon />}
              {label}
              {menu && a.arrow && <TabsTriggerArrow />}
            </TabsTrigger>
          ))}
        </TabsList>
        {items.map(({ value, label }) => (
          <TabsContent key={value} value={value} className="px-1 py-3 text-muted-foreground">
            {label} view
          </TabsContent>
        ))}
      </Tabs>
    );
  },
  code: (a) => {
    const items = shown(a);
    const list = [
      a.variant !== "default" && `variant="${a.variant}"`,
      a.width === "full" && `className="w-full"`,
    ].filter(Boolean);
    const root = [
      `defaultValue="week"`,
      a.orientation !== "horizontal" && `orientation="vertical"`,
    ].filter(Boolean);
    const triggers = items.map(({ value, label, icon }, i) => {
      const attrs = [`value="${value}"`, a.disabled && i === items.length - 1 && "disabled"]
        .filter(Boolean)
        .join(" ");
      const arrow = a.variant === "line" && a.orientation === "vertical" && a.arrow;
      return `    <TabsTrigger ${attrs}>${a.icons ? `<${icon} />` : ""}${label}${arrow ? "<TabsTriggerArrow />" : ""}</TabsTrigger>`;
    });
    return [
      `<Tabs ${root.join(" ")}>`,
      `  <TabsList${list.length ? " " + list.join(" ") : ""}>`,
      ...triggers,
      `  </TabsList>`,
      ...items.map(
        ({ value, label }) => `  <TabsContent value="${value}">${label} view</TabsContent>`,
      ),
      `</Tabs>`,
    ].join("\n");
  },
  matrix: { rows: "variant", cols: "count" },
});
