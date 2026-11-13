import {
  RiAddLine,
  RiArrowRightLine,
  RiArrowUpLine,
  RiCalendar2Fill,
  RiCalendar2Line,
  RiCalendarEventLine,
  RiCheckboxCircleFill,
  RiCheckboxCircleLine,
  RiDeleteBinLine,
  RiFlag2Fill,
  RiGitPullRequestLine,
  RiRepeatLine,
  RiSparkling2Fill,
  RiSunFill,
  RiSunLine,
  RiTimeLine,
} from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import { Chip, ChipGroup, ChipSwatch } from "@zaped/ui/components/chip";
import {
  EventBlock,
  EventBlockTag,
  EventBlockTime,
  EventBlockTitle,
} from "@zaped/ui/components/event-block";
import {
  MobileDockField,
  MobileDockInput,
  MobileNav,
  MobileNavAction,
  MobileNavBar,
  MobileNavItem,
} from "@zaped/ui/components/mobile-nav";
import {
  SwipeRow,
  SwipeRowAction,
  SwipeRowActions,
  SwipeRowContent,
} from "@zaped/ui/components/swipe-row";
import {
  TaskGroup,
  TaskGroupCount,
  TaskGroupHeader,
  TaskGroupLabel,
  TaskRow,
  TaskRowCheck,
  TaskRowContent,
  TaskRowMeta,
  TaskRowTitle,
  TaskRowWhen,
} from "@zaped/ui/components/task-row";
import {
  TimeGrid,
  TimeGridBody,
  TimeGridColumn,
  TimeGridDay,
  TimeGridDays,
  TimeGridGutter,
  TimeGridHeader,
  TimeGridNow,
  TimeGridTimezone,
  timeGridSlot,
} from "@zaped/ui/components/time-grid";
import { useEffect, useRef, type ReactNode } from "react";

import { defineStory, type Args } from "../lib/story";

function Phone({ children, nav }: { children: ReactNode; nav: ReactNode }) {
  return (
    <div className="relative h-211 w-97.5 overflow-hidden rounded-[44px] bg-background shadow-md inset-ring-8 inset-ring-foreground">
      <div className="absolute inset-2 flex flex-col overflow-hidden rounded-[36px]">
        <div className="flex h-12 shrink-0 items-end justify-between px-8 pb-1 text-sm font-semibold tabular-nums">
          9:41
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:none]">{children}</div>
        <div className="absolute inset-x-4 bottom-6.5">{nav}</div>
      </div>
    </div>
  );
}

function Heading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="px-5 pt-3 pb-2">
      <div className="text-sm text-muted-foreground">{eyebrow}</div>
      <div className="text-[30px]/9 font-semibold tracking-[-0.02em]">{title}</div>
    </div>
  );
}

function Nav({ active }: { active: string }) {
  const items = [
    { key: "today", label: "Today", on: RiSunFill, off: RiSunLine },
    { key: "calendar", label: "Calendar", on: RiCalendar2Fill, off: RiCalendar2Line },
    { key: "tasks", label: "Tasks", on: RiCheckboxCircleFill, off: RiCheckboxCircleLine },
  ];
  return (
    <MobileNav>
      <MobileNavBar>
        {items.map(({ key, label, on: On, off: Off }) => (
          <MobileNavItem key={key} aria-current={active === key ? "page" : undefined}>
            {active === key ? <On /> : <Off />}
            {label}
          </MobileNavItem>
        ))}
        <MobileNavItem tone="ai">
          <RiSparkling2Fill />
          Ask
        </MobileNavItem>
      </MobileNavBar>
      <MobileNavAction aria-label="New">
        <RiAddLine />
      </MobileNavAction>
    </MobileNav>
  );
}

function Dock() {
  return (
    <MobileNav>
      <MobileDockField>
        <MobileDockInput placeholder="Add a task…" aria-label="New task" />
        <Button size="icon-sm" className="rounded-full" aria-label="Add">
          <RiArrowUpLine />
        </Button>
      </MobileDockField>
      <MobileNavAction size="sm" tone="ai" aria-label="Ask">
        <RiSparkling2Fill />
      </MobileNavAction>
    </MobileNav>
  );
}

const lists = {
  Launch: "var(--color-blue-500)",
  "Design system": "var(--color-sky-500)",
  Home: "var(--color-green-500)",
  Hiring: "var(--color-orange-500)",
} as const;

const flags = { 1: "text-red-base", 2: "text-orange-base", 3: "text-blue-base" } as const;

type Task = {
  title: string;
  list: keyof typeof lists;
  when?: { icon: typeof RiTimeLine; label: string };
  p?: keyof typeof flags;
  done?: boolean;
};

const tasks: { label: string; tone?: "overdue"; items: Task[] }[] = [
  {
    label: "Overdue",
    tone: "overdue",
    items: [
      {
        title: "Send offer letter to Maya",
        list: "Hiring",
        when: { icon: RiTimeLine, label: "Yesterday" },
        p: 1,
      },
    ],
  },
  {
    label: "Today",
    items: [
      {
        title: "Prep slides for design crit",
        list: "Launch",
        when: { icon: RiTimeLine, label: "10:00" },
        p: 2,
        done: true,
      },
      {
        title: "Draft pitch deck",
        list: "Launch",
        when: { icon: RiTimeLine, label: "~2h · unscheduled" },
        p: 1,
      },
      {
        title: "Review Priya's PR #482",
        list: "Design system",
        when: { icon: RiGitPullRequestLine, label: "GitHub" },
        p: 2,
      },
      {
        title: "Book flights to Lisbon",
        list: "Home",
        when: { icon: RiRepeatLine, label: "Before Fri" },
        p: 3,
      },
    ],
  },
];

function Row({ task, open }: { task: Task; open: boolean }) {
  const When = task.when?.icon;
  return (
    <SwipeRow defaultOpen={open}>
      <SwipeRowActions>
        <SwipeRowAction tone="brand">
          <RiCalendarEventLine />
          Schedule
        </SwipeRowAction>
        <SwipeRowAction tone="orange">
          <RiArrowRightLine />
          Tomorrow
        </SwipeRowAction>
        <SwipeRowAction tone="destructive">
          <RiDeleteBinLine />
          Delete
        </SwipeRowAction>
      </SwipeRowActions>
      <SwipeRowContent>
        <TaskRow size="lg" done={task.done}>
          <TaskRowCheck
            color={lists[task.list]}
            defaultChecked={task.done}
            aria-label={`Complete ${task.title}`}
          />
          <TaskRowContent>
            <TaskRowTitle>{task.title}</TaskRowTitle>
            <TaskRowMeta>
              <TaskRowWhen>
                <ChipSwatch style={{ background: lists[task.list] }} />
                {task.list}
              </TaskRowWhen>
              {task.when && When && (
                <TaskRowWhen>
                  <When />
                  {task.when.label}
                </TaskRowWhen>
              )}
              {task.p && (
                <TaskRowWhen className={flags[task.p]}>
                  <RiFlag2Fill />P{task.p}
                </TaskRowWhen>
              )}
            </TaskRowMeta>
          </TaskRowContent>
        </TaskRow>
      </SwipeRowContent>
    </SwipeRow>
  );
}

function Tasks({ open }: { open: boolean }) {
  return (
    <div className="pb-30">
      <Heading eyebrow="5 open · 1 overdue" title="Tasks" />
      <ChipGroup defaultValue={["all"]} className="px-4 py-1">
        <Chip value="all">All</Chip>
        {Object.entries(lists).map(([name, color]) => (
          <Chip key={name} value={name}>
            <ChipSwatch style={{ background: color }} />
            {name}
          </Chip>
        ))}
      </ChipGroup>
      {tasks.map((g) => (
        <TaskGroup key={g.label}>
          <TaskGroupHeader className="px-5 pt-4.5">
            <TaskGroupLabel tone={g.tone}>{g.label}</TaskGroupLabel>
            <TaskGroupCount>{g.items.length}</TaskGroupCount>
          </TaskGroupHeader>
          {g.items.map((t, i) => (
            <Row key={t.title} task={t} open={open && g.label === "Today" && i === 1} />
          ))}
        </TaskGroup>
      ))}
    </div>
  );
}

export const mobileNavStory = defineStory({
  id: "mobile-nav",
  title: "Mobile nav",
  group: "Mobile",
  description:
    "The floating bottom bar on phones: a frosted pill of tabs with Ask in purple, and a separate round create button. The dock is the quick-add variant, a frosted field with its own Ask button. Placement is the app's job.",
  args: {
    kind: { control: "select", options: ["nav", "dock"], default: "nav" },
    active: { control: "select", options: ["today", "calendar", "tasks"], default: "tasks" },
  },
  render: (a) => (
    <Phone nav={a.kind === "dock" ? <Dock /> : <Nav active={String(a.active)} />}>
      <Tasks open={false} />
    </Phone>
  ),
  code: () =>
    [
      "<MobileNav>",
      "  <MobileNavBar>",
      '    <MobileNavItem aria-current="page"><RiCheckboxCircleFill />Tasks</MobileNavItem>',
      '    <MobileNavItem tone="ai"><RiSparkling2Fill />Ask</MobileNavItem>',
      "  </MobileNavBar>",
      '  <MobileNavAction aria-label="New"><RiAddLine /></MobileNavAction>',
      "</MobileNav>",
    ].join("\n"),
});

export const swipeRowStory = defineStory({
  id: "swipe-row",
  title: "Swipe row",
  group: "Mobile",
  description:
    "The phone task list. Rows are the large TaskRow size and swipe left to reveal actions; release past 60px to snap open, tap the row to close. Drag with the mouse to try it.",
  args: {
    open: { control: "boolean", default: true },
  },
  render: (a) => (
    <Phone key={String(a.open)} nav={<Nav active="tasks" />}>
      <Tasks open={Boolean(a.open)} />
    </Phone>
  ),
  code: () =>
    [
      "<SwipeRow>",
      "  <SwipeRowActions>",
      '    <SwipeRowAction tone="brand"><RiCalendarEventLine />Schedule</SwipeRowAction>',
      '    <SwipeRowAction tone="destructive"><RiDeleteBinLine />Delete</SwipeRowAction>',
      "  </SwipeRowActions>",
      "  <SwipeRowContent>",
      '    <TaskRow size="lg">…</TaskRow>',
      "  </SwipeRowContent>",
      "</SwipeRow>",
    ].join("\n"),
});

const tone = (name: string) => `var(--color-${name}-500)`;

const hm = (h: number, m = 0) => h * 60 + m;
const time = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;

const days = [
  { weekday: "Wed", date: 11 },
  { weekday: "Thu", date: 12, today: true },
  { weekday: "Fri", date: 13 },
];

const events: { day: number; start: number; end: number; title: string; color: string }[] = [
  { day: 0, start: hm(9), end: hm(10, 30), title: "Design review", color: "blue" },
  { day: 0, start: hm(13), end: hm(15), title: "Deep work", color: "teal" },
  { day: 1, start: hm(9, 30), end: hm(10), title: "Standup", color: "orange" },
  { day: 1, start: hm(10), end: hm(11, 30), title: "Design crit", color: "blue" },
  { day: 1, start: hm(12, 30), end: hm(13), title: "Dentist", color: "pink" },
  { day: 1, start: hm(17), end: hm(18), title: "Team retro", color: "orange" },
  { day: 2, start: hm(10), end: hm(12), title: "Focus: pitch", color: "teal" },
  { day: 2, start: hm(13), end: hm(14), title: "Lunch with Sam", color: "green" },
];

const NOW = hm(11, 20);

function ThreeDay({ a }: { a: Args }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: 64 * 8 });
  }, []);
  return (
    <div className="flex h-full flex-col">
      <Heading eyebrow="Week 46" title="November" />
      <TimeGrid ref={ref} days={3} size="lg" className="min-h-0 flex-1 pb-30">
        <TimeGridHeader>
          <TimeGridDays>
            <TimeGridTimezone />
            {days.map((d) => (
              <TimeGridDay key={d.date} {...d} />
            ))}
          </TimeGridDays>
        </TimeGridHeader>
        <TimeGridBody>
          <TimeGridGutter format={(h) => String(h).padStart(2, "0")} />
          {days.map((d, day) => (
            <TimeGridColumn key={d.date}>
              {events
                .filter((e) => e.day === day)
                .map((e) => (
                  <EventBlock
                    key={e.title}
                    color={tone(e.color)}
                    past={e.end <= NOW && day <= 1}
                    style={timeGridSlot(e.start, e.end)}
                  >
                    <EventBlockTitle>{e.title}</EventBlockTitle>
                    <EventBlockTime>
                      {time(e.start)} – {time(e.end)}
                    </EventBlockTime>
                  </EventBlock>
                ))}
              {day === 1 && a.draft && (
                <EventBlock variant="draft" render={<div />} style={timeGridSlot(hm(14), hm(16))}>
                  <EventBlockTag>
                    <RiSparkling2Fill />
                    Draft
                  </EventBlockTag>
                  <EventBlockTitle>Pitch deck</EventBlockTitle>
                  <EventBlockTime>14:00 – 16:00</EventBlockTime>
                </EventBlock>
              )}
            </TimeGridColumn>
          ))}
          <TimeGridNow minutes={NOW} />
        </TimeGridBody>
      </TimeGrid>
    </div>
  );
}

export const mobileCalendarStory = defineStory({
  id: "mobile-calendar",
  title: "3-day calendar",
  group: "Mobile",
  description:
    "The phone calendar: TimeGrid with three days and the large size, which widens hours to 64px, narrows the gutter and rounds the date. Event blocks read the size and grow their text.",
  args: {
    draft: { control: "boolean", default: true },
  },
  render: (a) => (
    <Phone nav={<Nav active="calendar" />}>
      <ThreeDay a={a} />
    </Phone>
  ),
  code: () =>
    [
      '<TimeGrid days={3} size="lg">',
      "  <TimeGridHeader>…</TimeGridHeader>",
      "  <TimeGridBody>…</TimeGridBody>",
      "</TimeGrid>",
    ].join("\n"),
});
