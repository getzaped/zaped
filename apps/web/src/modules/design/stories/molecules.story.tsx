import { RiCalendarScheduleLine, RiHashtag, RiInbox2Line, RiTimeLine } from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import { Chip, ChipGroup, ChipSwatch, ChipToken } from "@zaped/ui/components/chip";
import { DateNav, type DateNavViewName } from "@zaped/ui/components/date-nav";
import { SearchField } from "@zaped/ui/components/search-field";
import {
  SectionHeader,
  SectionHeaderAction,
  SectionHeaderMeta,
  SectionHeaderTitle,
} from "@zaped/ui/components/section-header";
import { useState } from "react";

import { defineStory, type Args } from "../lib/story";

export const searchFieldStory = defineStory({
  id: "search-field",
  title: "Search field",
  group: "Molecules",
  description:
    "An InputGroup with a search icon and an optional key hint. sm is the 32px filter field used above calendar and people lists.",
  args: {
    size: { control: "select", options: ["sm", "default"], default: "sm" },
    shortcut: { control: "text", default: "C" },
    disabled: { control: "boolean", default: false },
  },
  render: (a) => (
    <SearchField
      className="w-64"
      size={a.size as "sm" | "default"}
      shortcut={String(a.shortcut) || undefined}
      disabled={Boolean(a.disabled)}
      placeholder="Filter 6 calendars…"
    />
  ),
  code: (a) =>
    `<SearchField${a.size !== "default" ? ` size="${a.size}"` : ""}${a.shortcut ? ` shortcut="${a.shortcut}"` : ""} placeholder="Filter 6 calendars…" />`,
});

const filters = [
  { value: "all", label: "All" },
  { value: "work", label: "Work", swatch: "bg-blue-base" },
  { value: "meetings", label: "Meetings", swatch: "bg-orange-base" },
  { value: "personal", label: "Personal", swatch: "bg-pink-base" },
];

export const chipStory = defineStory({
  id: "chip",
  title: "Chip",
  group: "Molecules",
  description:
    "Chip is a pressable filter pill on base-ui's Toggle; ChipGroup lays them out in a scrolling row. ChipToken is the static tag that quick add turns parsed words into.",
  args: {
    multiple: { control: "boolean", default: false },
    disabled: { control: "boolean", default: false },
  },
  render: (a) => (
    <div className="flex w-96 flex-col gap-6">
      <ChipGroup
        key={String(a.multiple)}
        multiple={Boolean(a.multiple)}
        defaultValue={["work"]}
        aria-label="Calendars"
      >
        {filters.map((f) => (
          <Chip
            key={f.value}
            value={f.value}
            disabled={Boolean(a.disabled) && f.value === "personal"}
          >
            {f.swatch && <ChipSwatch className={f.swatch} />}
            {f.label}
          </Chip>
        ))}
      </ChipGroup>
      <div className="flex flex-wrap gap-1.5">
        <ChipToken>
          <RiInbox2Line />
          Inbox
        </ChipToken>
        <ChipToken>
          <RiHashtag />
          launch
        </ChipToken>
        <ChipToken>
          <RiCalendarScheduleLine />
          Tomorrow 9:00
        </ChipToken>
        <ChipToken>
          <RiTimeLine />
          2h
        </ChipToken>
        <ChipToken>
          <ChipSwatch className="bg-red-base" />
          P2
        </ChipToken>
      </div>
    </div>
  ),
  code: (a) =>
    [
      `<ChipGroup${a.multiple ? " multiple" : ""} defaultValue={["work"]}>`,
      '  <Chip value="all">All</Chip>',
      '  <Chip value="work"><ChipSwatch className="bg-blue-base" />Work</Chip>',
      "</ChipGroup>",
      "<ChipToken><RiHashtag />launch</ChipToken>",
    ].join("\n"),
});

export const sectionHeaderStory = defineStory({
  id: "section-header",
  title: "Section header",
  group: "Molecules",
  description:
    "A medium title with a muted count or a small action on the right, as above Schedule and Tasks on mobile.",
  args: {
    end: { control: "select", options: ["meta", "action"], default: "meta" },
    title: { control: "text", default: "Schedule" },
  },
  render: (a) => (
    <SectionHeader className="w-80">
      <SectionHeaderTitle>{a.title}</SectionHeaderTitle>
      {a.end === "meta" ? (
        <SectionHeaderMeta>3 meetings</SectionHeaderMeta>
      ) : (
        <SectionHeaderAction>
          <Button variant="ghost" size="xs">
            See all
          </Button>
        </SectionHeaderAction>
      )}
    </SectionHeader>
  ),
  code: (a) =>
    [
      "<SectionHeader>",
      `  <SectionHeaderTitle>${a.title}</SectionHeaderTitle>`,
      a.end === "meta"
        ? "  <SectionHeaderMeta>3 meetings</SectionHeaderMeta>"
        : '  <SectionHeaderAction><Button variant="ghost" size="xs">See all</Button></SectionHeaderAction>',
      "</SectionHeader>",
    ].join("\n"),
});

const today = new Date(2026, 10, 12);

function DateNavDemo({ a }: { a: Args }) {
  const [date, setDate] = useState(today);
  const [view, setView] = useState<DateNavViewName>("week");
  const label = (d: Date, long = false) =>
    d.toLocaleDateString(
      "en-GB",
      long
        ? { weekday: "long", day: "numeric", month: "long" }
        : { weekday: "short", day: "numeric", month: "short" },
    );
  const monday = new Date(date);
  monday.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const range = view === "week" ? `${label(monday)} – ${label(sunday)}` : label(date, true);
  return (
    <div className="flex w-150 flex-col gap-3">
      <DateNav
        date={date}
        onDateChange={setDate}
        view={view}
        onViewChange={setView}
        views={a.month ? ["day", "week", "month"] : ["day", "week"]}
        today={today}
      />
      <div className="px-2 text-sm text-muted-foreground">{range}</div>
    </div>
  );
}

export const dateNavStory = defineStory({
  id: "date-nav",
  title: "Date nav",
  group: "Molecules",
  description:
    "The calendar header: the month opens a mini month to jump to any date, the pager steps by the current view, and the segmented control switches Day and Week.",
  args: {
    month: { control: "boolean", default: false },
  },
  render: (a) => <DateNavDemo key={String(a.month)} a={a} />,
  code: () => "<DateNav date={date} onDateChange={setDate} view={view} onViewChange={setView} />",
});
