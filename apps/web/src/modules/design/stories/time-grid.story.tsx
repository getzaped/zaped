import { RiCloseLine, RiSparkling2Fill } from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import {
  EventBlock,
  EventBlockActions,
  EventBlockDot,
  EventBlockResize,
  EventBlockTag,
  EventBlockTime,
  EventBlockTitle,
} from "@zaped/ui/components/event-block";
import {
  TimeGrid,
  TimeGridAllDay,
  TimeGridAllDayChip,
  TimeGridBody,
  TimeGridColumn,
  TimeGridDay,
  TimeGridDays,
  TimeGridDrop,
  TimeGridGutter,
  TimeGridHeader,
  TimeGridNow,
  TimeGridTimezone,
  layoutDay,
  timeGridSlot,
} from "@zaped/ui/components/time-grid";
import { useEffect, useRef } from "react";

import { defineStory, type Args } from "../lib/story";

const week = [
  { weekday: "Mon", date: 9 },
  { weekday: "Tue", date: 10 },
  { weekday: "Wed", date: 11 },
  { weekday: "Thu", date: 12, today: true },
  { weekday: "Fri", date: 13 },
  { weekday: "Sat", date: 14, weekend: true },
  { weekday: "Sun", date: 15, weekend: true },
];

const tone = (name: string) => `var(--color-${name}-500)`;

const hm = (h: number, m = 0) => h * 60 + m;
const time = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;

type Mock = {
  day: number;
  start: number;
  end: number;
  title: string;
  color: string;
  past?: boolean;
  picked?: boolean;
};

const events: Mock[] = [
  { day: 0, start: hm(9), end: hm(10), title: "Planning", color: "blue", past: true },
  { day: 0, start: hm(13), end: hm(15), title: "Deep work", color: "teal", past: true },
  { day: 1, start: hm(10), end: hm(10, 30), title: "Standup", color: "orange", past: true },
  {
    day: 1,
    start: hm(12, 30),
    end: hm(13, 30),
    title: "Lunch with Sam",
    color: "green",
    past: true,
  },
  { day: 2, start: hm(9), end: hm(11), title: "Design review", color: "blue", past: true },
  { day: 3, start: hm(9, 30), end: hm(9, 45), title: "Standup", color: "orange", past: true },
  { day: 3, start: hm(11), end: hm(12), title: "Pricing review", color: "blue", picked: true },
  { day: 3, start: hm(11, 30), end: hm(12, 30), title: "Design sync", color: "teal" },
  { day: 3, start: hm(16), end: hm(17), title: "Gym", color: "pink" },
  { day: 4, start: hm(10), end: hm(12), title: "Focus: pitch", color: "teal" },
  { day: 4, start: hm(14), end: hm(15), title: "1:1 Alex", color: "orange" },
  { day: 5, start: hm(11), end: hm(13), title: "Farmers market", color: "green" },
];

const lanesFor = (day: number) =>
  layoutDay(
    events
      .filter((e) => e.day === day)
      .map((e) => ({ id: e.title + e.start, start: e.start, end: e.end })),
  );

function Week({ a }: { a: Args }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: 48 * 8 - 16 });
  }, []);
  const days = Number(a.days) as 1 | 3 | 7;
  const shown = days === 7 ? week : days === 3 ? week.slice(3, 6) : week.slice(3, 4);
  const offset = days === 7 ? 0 : 3;
  const drop = a.drop ? { start: hm(13), end: hm(13, 30) } : null;

  return (
    <div className="h-130 w-215 overflow-hidden rounded-2xl shadow-md inset-ring inset-ring-border">
      <TimeGrid ref={ref} days={days} className="h-full">
        <TimeGridHeader>
          <TimeGridDays>
            <TimeGridTimezone>GMT+1</TimeGridTimezone>
            {shown.map((d) => (
              <TimeGridDay key={d.date} {...d} />
            ))}
          </TimeGridDays>
          {days === 7 && (
            <TimeGridAllDay>
              <TimeGridAllDayChip day={1} span={2} color={tone("purple")}>
                Offsite
              </TimeGridAllDayChip>
              <TimeGridAllDayChip day={4} color={tone("pink")}>
                Mum's birthday
              </TimeGridAllDayChip>
            </TimeGridAllDay>
          )}
        </TimeGridHeader>
        <TimeGridBody>
          <TimeGridGutter
            now={{ minutes: hm(10, 24), label: "10:24" }}
            marks={
              drop
                ? [
                    { minutes: drop.start, label: "13:00" },
                    { minutes: drop.end, label: "13:30" },
                  ]
                : []
            }
          />
          {shown.map((d, i) => {
            const day = i + offset;
            return (
              <TimeGridColumn key={d.date} weekend={d.weekend}>
                {events
                  .filter((e) => e.day === day)
                  .map((e) => (
                    <EventBlock
                      key={e.title + e.start}
                      color={tone(e.color)}
                      past={e.past}
                      picked={Boolean(a.picked) && e.picked}
                      size={e.end - e.start <= 30 ? "short" : "default"}
                      style={timeGridSlot(e.start, e.end, lanesFor(day).get(e.title + e.start))}
                    >
                      <EventBlockTitle>{e.title}</EventBlockTitle>
                      <EventBlockTime>
                        {time(e.start)} – {time(e.end)}
                      </EventBlockTime>
                    </EventBlock>
                  ))}
                {day === 3 && (
                  <>
                    <EventBlock
                      variant="task"
                      color={tone("blue")}
                      style={timeGridSlot(hm(14), hm(15, 30))}
                    >
                      <EventBlockTitle>
                        <EventBlockDot />
                        Pitch deck
                      </EventBlockTitle>
                      <EventBlockTime>14:00 – 15:30</EventBlockTime>
                    </EventBlock>
                    {a.peer && (
                      <EventBlock
                        variant="peer"
                        color={tone("purple")}
                        render={<div />}
                        style={timeGridSlot(hm(12, 30), hm(13, 30))}
                      >
                        <EventBlockTitle>Sam · busy</EventBlockTitle>
                      </EventBlock>
                    )}
                  </>
                )}
                {day === 4 && a.draft && (
                  <EventBlock
                    variant="draft"
                    render={<div />}
                    style={timeGridSlot(hm(15, 30), hm(17, 30))}
                  >
                    <EventBlockTag>
                      <RiSparkling2Fill />
                      Suggested
                    </EventBlockTag>
                    <EventBlockTitle>Write release notes</EventBlockTitle>
                    <EventBlockTime>15:30 – 17:30</EventBlockTime>
                    <EventBlockActions>
                      <Button
                        size="xs"
                        className="h-6 flex-1 bg-purple-base text-white hover:bg-purple-950"
                      >
                        Accept
                      </Button>
                      <Button
                        variant="outline"
                        size="icon-xs"
                        className="size-6"
                        aria-label="Dismiss"
                      >
                        <RiCloseLine />
                      </Button>
                    </EventBlockActions>
                  </EventBlock>
                )}
                {day === 2 && a.pending && (
                  <EventBlock pending color={tone("blue")} style={timeGridSlot(hm(14), hm(15))}>
                    <EventBlockTitle />
                    <EventBlockTime>14:00 – 15:00</EventBlockTime>
                  </EventBlock>
                )}
                {day === 3 && drop && <TimeGridDrop start={drop.start} end={drop.end} />}
              </TimeGridColumn>
            );
          })}
          <TimeGridNow minutes={hm(10, 24)} />
        </TimeGridBody>
      </TimeGrid>
    </div>
  );
}

export const timeGridStory = defineStory({
  id: "time-grid",
  title: "Time grid",
  group: "Compounds",
  description:
    "The calendar: sticky day header with today in brand, an all-day row, an hour gutter with the now pill and a now line across every day, and columns that EventBlocks are placed in with timeGridSlot(start, end). Overlays: a colleague's busy time, an AI draft, a pending new event and a drop outline.",
  args: {
    days: { control: "select", options: ["7", "3", "1"], default: "7" },
    picked: { control: "boolean", default: true },
    peer: { control: "boolean", default: true },
    draft: { control: "boolean", default: true },
    pending: { control: "boolean", default: true },
    drop: { control: "boolean", default: true },
  },
  render: (a) => <Week key={String(a.days)} a={a} />,
  code: () =>
    [
      "<TimeGrid days={7}>",
      "  <TimeGridHeader>",
      "    <TimeGridDays>",
      "      <TimeGridTimezone>GMT+1</TimeGridTimezone>",
      '      <TimeGridDay weekday="Thu" date={12} today />',
      "    </TimeGridDays>",
      "  </TimeGridHeader>",
      "  <TimeGridBody>",
      '    <TimeGridGutter now={{ minutes: 624, label: "10:24" }} />',
      "    <TimeGridColumn>",
      '      <EventBlock color="var(--color-blue-500)" style={timeGridSlot(660, 720)}>…</EventBlock>',
      "    </TimeGridColumn>",
      "    <TimeGridNow minutes={624} />",
      "  </TimeGridBody>",
      "</TimeGrid>",
    ].join("\n"),
});

const colors: string[] = ["blue", "teal", "orange", "green", "pink", "purple"];

export const eventBlockStory = defineStory({
  id: "event-block",
  title: "Event block",
  group: "Compounds",
  description:
    "An event on the grid: a tinted card with a colour bar. task is a time-blocked task (white, ring, list-colour dot); short puts title and time on one line. EventBlockResize is the bottom-edge handle for changing the duration; its bar shows on hover.",
  args: {
    color: { control: "select", options: colors, default: "blue" },
    variant: { control: "select", options: ["default", "task"], default: "default" },
    state: {
      control: "select",
      options: ["default", "past", "picked", "pending"],
      default: "default",
    },
    resize: { control: "boolean", default: true },
  },
  render: (a) => (
    <div className="relative h-16 w-48">
      <EventBlock
        color={tone(String(a.color))}
        variant={a.variant as "default" | "task"}
        past={a.state === "past"}
        picked={a.state === "picked"}
        pending={a.state === "pending"}
        className="inset-y-0"
      >
        <EventBlockTitle>
          {a.variant === "task" && <EventBlockDot />}
          Pricing review
        </EventBlockTitle>
        <EventBlockTime>11:00 – 12:00</EventBlockTime>
        {a.resize && <EventBlockResize />}
      </EventBlock>
    </div>
  ),
  code: (a) =>
    `<EventBlock color="${a.color}"${a.variant !== "default" ? ` variant="${a.variant}"` : ""}${a.state !== "default" ? ` ${a.state}` : ""} style={timeGridSlot(660, 720)}>\n  <EventBlockTitle>Pricing review</EventBlockTitle>\n  <EventBlockTime>11:00 – 12:00</EventBlockTime>\n</EventBlock>`,
  matrix: { rows: "color", cols: "state" },
});
