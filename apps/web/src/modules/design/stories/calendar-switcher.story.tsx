import { RiAddLine, RiGoogleFill, RiInbox2Line, RiStackLine, RiSunLine } from "@remixicon/react";
import { Avatar, AvatarFallback, AvatarGroup } from "@zaped/ui/components/avatar";
import { Button } from "@zaped/ui/components/button";
import { ButtonGroup } from "@zaped/ui/components/button-group";
import { CheckList, CheckListGroup, CheckListItem } from "@zaped/ui/components/check-list";
import { ChipSwatch } from "@zaped/ui/components/chip";
import { ColorCheck } from "@zaped/ui/components/color-check";
import {
  Popover,
  PopoverContent,
  PopoverFooter,
  PopoverTrigger,
} from "@zaped/ui/components/popover";
import { SearchField } from "@zaped/ui/components/search-field";
import { Tabs, TabsCount, TabsList, TabsTrigger } from "@zaped/ui/components/tabs";

import { defineStory, type Args } from "../lib/story";

const accounts = [
  {
    name: "alex@acme.co",
    calendars: [
      { name: "Work", color: "var(--color-blue-500)", on: true },
      { name: "Meetings", color: "var(--color-orange-500)", on: true },
      { name: "Focus", color: "var(--color-teal-500)", on: true },
    ],
  },
  {
    name: "Personal",
    calendars: [
      { name: "Life", color: "var(--color-green-500)", on: true },
      { name: "Birthdays", color: "var(--color-pink-500)", on: false },
    ],
  },
];

const dots = ["bg-blue-base", "bg-orange-base", "bg-teal-base"];

const people = [
  { name: "Sam Lee", initials: "SL", color: "orange", on: true },
  { name: "Jo Kim", initials: "JK", color: "green", on: true },
  { name: "Ria Patel", initials: "RP", color: "pink", on: false },
] as const;

function Switcher({ a, theme }: { a: Args; theme: string }) {
  return (
    <div className="flex h-110 w-160 justify-end p-4">
      <ButtonGroup>
        <Popover defaultOpen={a.open === "calendars"}>
          <PopoverTrigger render={<Button variant="outline" size="sm" />}>
            <span className="flex -space-x-1">
              {dots.map((d) => (
                <ChipSwatch
                  key={d}
                  className={`size-2.5 rounded-full ring-2 ring-background ${d}`}
                />
              ))}
            </span>
            5 calendars
          </PopoverTrigger>
          <PopoverContent
            align="end"
            showArrow={false}
            sideOffset={6}
            className={`${theme} w-70 p-2`}
          >
            <SearchField size="sm" shortcut="C" placeholder="Filter calendars" />
            <CheckList className="mt-1">
              {accounts.map((acct) => (
                <div key={acct.name}>
                  <CheckListGroup>
                    {acct.name === "Personal" ? <RiStackLine /> : <RiGoogleFill />}
                    {acct.name}
                  </CheckListGroup>
                  {acct.calendars.map((c) => (
                    <CheckListItem key={c.name}>
                      <ColorCheck size="sm" shape="square" color={c.color} defaultChecked={c.on} />
                      {c.name}
                    </CheckListItem>
                  ))}
                </div>
              ))}
            </CheckList>
            <PopoverFooter>
              <Button variant="ghost" size="xs">
                <RiAddLine data-icon="inline-start" />
                Connect a calendar
              </Button>
            </PopoverFooter>
          </PopoverContent>
        </Popover>
        <Popover defaultOpen={a.open === "meet"}>
          <PopoverTrigger render={<Button variant="outline" size="sm" />}>
            <AvatarGroup size="xs">
              {people
                .filter((p) => p.on)
                .map((p) => (
                  <Avatar key={p.name} color={p.color}>
                    <AvatarFallback>{p.initials}</AvatarFallback>
                  </Avatar>
                ))}
            </AvatarGroup>
            Meet
          </PopoverTrigger>
          <PopoverContent
            align="end"
            showArrow={false}
            sideOffset={6}
            className={`${theme} w-70 p-2`}
          >
            <SearchField size="sm" shortcut="M" placeholder="Search colleagues" />
            <CheckList className="mt-1">
              {people.map((p) => (
                <CheckListItem key={p.name}>
                  <ColorCheck
                    size="sm"
                    shape="square"
                    color="var(--color-blue-500)"
                    defaultChecked={p.on}
                  />
                  <Avatar size="xs" color={p.color}>
                    <AvatarFallback>{p.initials}</AvatarFallback>
                  </Avatar>
                  {p.name}
                </CheckListItem>
              ))}
            </CheckList>
            <PopoverFooter>
              <span className="px-1 text-xs text-subtle-foreground">
                Their busy time shows on your week
              </span>
            </PopoverFooter>
          </PopoverContent>
        </Popover>
        <Button variant="outline" size="sm">
          Share
        </Button>
      </ButtonGroup>
    </div>
  );
}

export const calendarSwitcherStory = defineStory({
  id: "calendar-switcher",
  title: "Calendar switcher",
  group: "Compounds",
  description:
    "The calendar header's switcher: which calendars show, whose busy time to overlay, and sharing. Built from ButtonGroup, Popover, SearchField and CheckList with ColorCheck, the square check that carries the calendar colour.",
  args: {
    open: { control: "select", options: ["none", "calendars", "meet"], default: "calendars" },
  },
  render: (a, theme) => <Switcher key={String(a.open)} a={a} theme={theme} />,
  code: () =>
    [
      "<CheckList>",
      "  <CheckListGroup><RiGoogleFill />alex@acme.co</CheckListGroup>",
      "  <CheckListItem>",
      '    <ColorCheck size="sm" shape="square" color="var(--color-blue-500)" defaultChecked />',
      "    Work",
      "  </CheckListItem>",
      "</CheckList>",
    ].join("\n"),
});

const lists = [
  { value: "inbox", label: "Inbox", count: 4, icon: true },
  { value: "today", label: "Today", count: 6, sun: true },
  { value: "all", label: "All", count: 18 },
  { value: "work", label: "Work", count: 7, swatch: "bg-blue-base" },
  { value: "launch", label: "Launch", count: 3, swatch: "bg-purple-base" },
  { value: "home", label: "Home", count: 2, swatch: "bg-green-base" },
];

export const listTabsStory = defineStory({
  id: "list-tabs",
  title: "List tabs",
  group: "Compounds",
  description:
    "The tasks pane's list switcher: Tabs with the pill variant, each with an icon or list colour and a count. It scrolls sideways when the lists overflow and keeps the active one in view.",
  args: {
    width: { control: "select", options: ["narrow", "wide"], default: "narrow" },
  },
  render: (a) => (
    <Tabs defaultValue="today" className={a.width === "narrow" ? "w-90" : "w-160"}>
      <TabsList variant="pill">
        {lists.map((l) => (
          <TabsTrigger key={l.value} value={l.value}>
            {l.icon && <RiInbox2Line />}
            {l.sun && <RiSunLine />}
            {l.swatch && <ChipSwatch className={l.swatch} />}
            {l.label}
            <TabsCount>{l.count}</TabsCount>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  ),
  code: () =>
    [
      '<Tabs defaultValue="today">',
      '  <TabsList variant="pill">',
      '    <TabsTrigger value="inbox"><RiInbox2Line />Inbox<TabsCount>4</TabsCount></TabsTrigger>',
      '    <TabsTrigger value="work"><ChipSwatch className="bg-blue-base" />Work<TabsCount>7</TabsCount></TabsTrigger>',
      "  </TabsList>",
      "</Tabs>",
    ].join("\n"),
});
