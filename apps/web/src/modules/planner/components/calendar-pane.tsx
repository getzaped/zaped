import { useDroppable } from "@dnd-kit/core";
import { Badge } from "@zaped/ui/components/badge";
import { DateNavPager, DateNavTitle } from "@zaped/ui/components/date-nav";
import { Kbd } from "@zaped/ui/components/kbd";
import { PopoverTrigger } from "@zaped/ui/components/popover";
import { Tabs, TabsList, TabsTrigger } from "@zaped/ui/components/tabs";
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
} from "@zaped/ui/components/time-grid";
import { Tooltip, TooltipContent, TooltipTrigger } from "@zaped/ui/components/tooltip";
import { cn } from "@zaped/ui/lib/utils";
import { addDays, addMonths, addWeeks, getWeek, isSameDay, isWeekend } from "date-fns";
import { useEffect, useRef, type ComponentProps } from "react";

import type { ClockFormat, WeekStart } from "@/constants/preference";
import { usePreferences } from "@/shared/hooks/use-preferences";

import {
  CALENDAR_EVENT_COPY,
  DAYS_PER_WEEK,
  DropZone,
  GUTTER_BY_CLOCK,
  HOUR_HEIGHT_PX,
  PLANNER_VIEW_OPTIONS,
  SHORTCUTS,
  VIEW_SHORTCUTS,
  PlannerView,
  SCROLL_TOP_OFFSET_PX,
  WEEK_BADGE_PREFIX,
  WEEK_FIRST_CONTAINS_DATE,
} from "../constants";
import {
  atMinutes,
  formatClock,
  formatDayOfMonth,
  formatHour,
  formatTimezone,
  formatWeekday,
  minutesOf,
  toDayKey,
  visibleDays,
} from "../lib/dates";
import { useCalendarEvents } from "../hooks/use-calendar-events";
import { DraftKind, useDraft } from "../hooks/use-draft";
import { useEventDraft } from "../hooks/use-event-draft";
import { useFillHours } from "../hooks/use-fill-hours";
import type { DragState, TimeblockDnd } from "../hooks/use-timeblock-dnd";
import { isEventDrag, type DropData } from "../lib/dnd";
import {
  allDayChips,
  eventLayoutId,
  eventTitle,
  isDeclined,
  segmentsOn,
  type AllDayChip,
  type EventSegment,
} from "../lib/events";
import { eventPopover } from "../lib/event-popover";
import { findClash, lanesOf } from "../lib/schedule";
import { isScheduled, type ScheduledTodo, type Todo, type TodoActions } from "../types";
import { CalendarEventBlock } from "./calendar-event-block";
import { EventDraftBlock } from "./event-draft-block";
import { DraftComposer } from "./draft-composer";
import { EventPopover } from "./event-popover";
import { MonthPane } from "./month-pane";
import { TaskBlock } from "./task-block";

const STEP_BY_VIEW: Record<PlannerView, (date: Date, amount: number) => Date> = {
  [PlannerView.DAY]: addDays,
  [PlannerView.WEEK]: addWeeks,
  [PlannerView.MONTH]: addMonths,
};

const GRID_DAYS_BY_VIEW: Record<PlannerView, 1 | typeof DAYS_PER_WEEK> = {
  [PlannerView.DAY]: 1,
  [PlannerView.WEEK]: DAYS_PER_WEEK,
  [PlannerView.MONTH]: DAYS_PER_WEEK,
};

function DayBlocks({
  todos,
  segments,
  actions,
}: {
  todos: ScheduledTodo[];
  segments: EventSegment[];
  actions: TodoActions;
}) {
  const lanes = lanesOf(todos, segments);
  return (
    <>
      {segments.map((segment) => (
        <CalendarEventBlock
          key={segment.event.id}
          segment={segment}
          lane={lanes.get(eventLayoutId(segment.event))}
        />
      ))}
      {todos.map((todo) => (
        <TaskBlock key={todo.id} todo={todo} actions={actions} lane={lanes.get(todo.id)} />
      ))}
    </>
  );
}

function AllDayRow({ chips }: { chips: AllDayChip[] }) {
  if (chips.length === 0) return null;
  return (
    <TimeGridAllDay label={CALENDAR_EVENT_COPY.ALL_DAY} className="grid-flow-row-dense">
      {chips.map(({ event, day, span }) => (
        <PopoverTrigger
          key={event.id}
          handle={eventPopover}
          payload={event}
          nativeButton={false}
          render={
            <TimeGridAllDayChip
              color={event.calendarColor}
              day={day}
              span={span}
              data-past={isDeclined(event) || undefined}
              className="cursor-pointer outline-none focus-visible:shadow-focus data-past:opacity-55"
            >
              {eventTitle(event)}
            </TimeGridAllDayChip>
          }
        />
      ))}
    </TimeGridAllDay>
  );
}

function DroppableColumn({
  day,
  register,
  ...props
}: ComponentProps<typeof TimeGridColumn> & {
  day: Date;
  register: TimeblockDnd["registerColumn"];
}) {
  const data: DropData = { zone: DropZone.COLUMN, day };
  const { setNodeRef } = useDroppable({ id: toDayKey(day), data });

  return (
    <TimeGridColumn
      ref={(element: HTMLDivElement | null) => {
        setNodeRef(element);
        if (!element) return;
        const unregister = register(day, element);
        return () => {
          setNodeRef(null);
          unregister();
        };
      }}
      {...props}
    />
  );
}

function dropMarks(drag: DragState | null, clock: ClockFormat) {
  if (!drag?.target) return [];
  const { day, start, duration } = drag.target;
  return [start, start + duration].map((minutes) => ({
    minutes,
    label: formatClock(atMinutes(day, minutes), clock),
  }));
}

function DropOutline({
  drag,
  day,
  scheduled,
}: {
  drag: DragState | null;
  day: Date;
  scheduled: ScheduledTodo[];
}) {
  const target = drag?.target;
  if (!drag || !target || !isSameDay(target.day, day)) return null;
  const clash = isEventDrag(drag) ? undefined : findClash(scheduled, drag.todo, target);
  return (
    <TimeGridDrop start={target.start} end={target.start + target.duration} clash={clash?.text} />
  );
}

function CalendarBar({
  now,
  date,
  view,
  weekStartsOn,
  onDateChange,
  onViewChange,
}: {
  now: Date;
  date: Date;
  view: PlannerView;
  weekStartsOn: WeekStart;
  onDateChange: (date: Date) => void;
  onViewChange: (view: PlannerView) => void;
}) {
  const step = STEP_BY_VIEW[view];

  return (
    <div className="flex h-16 shrink-0 items-center gap-2 border-b border-border pr-4 pl-3">
      <DateNavTitle
        date={date}
        onDateChange={onDateChange}
        view={view}
        weekStartsOn={weekStartsOn}
        today={now}
      />
      {view !== PlannerView.MONTH && (
        <Badge>
          {WEEK_BADGE_PREFIX}
          {getWeek(date, {
            weekStartsOn,
            firstWeekContainsDate: WEEK_FIRST_CONTAINS_DATE[weekStartsOn],
          })}
        </Badge>
      )}
      <div className="ml-auto flex items-center gap-2">
        <DateNavPager
          view={view}
          onPrevious={() => onDateChange(step(date, -1))}
          onToday={() => onDateChange(now)}
          onNext={() => onDateChange(step(date, 1))}
        />
        <Tabs value={view} onValueChange={(value: PlannerView) => onViewChange(value)}>
          <TabsList>
            {PLANNER_VIEW_OPTIONS.map(({ value, label }) => (
              <Tooltip key={value}>
                <TooltipTrigger render={<TabsTrigger value={value} className="w-16" />}>
                  {label}
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  {label}
                  <Kbd>{SHORTCUTS[VIEW_SHORTCUTS[value]].LABEL}</Kbd>
                </TooltipContent>
              </Tooltip>
            ))}
          </TabsList>
        </Tabs>
      </div>
    </div>
  );
}

export function CalendarPane({
  todos,
  now,
  date,
  view,
  onDateChange,
  onViewChange,
  onOpenDay,
  actions,
  dnd,
}: {
  todos: Todo[];
  now: Date;
  date: Date;
  view: PlannerView;
  onDateChange: (date: Date) => void;
  onViewChange: (view: PlannerView) => void;
  onOpenDay: (day: Date) => void;
  actions: TodoActions;
  dnd: TimeblockDnd;
}) {
  const grid = useRef<HTMLDivElement>(null);
  const { preferences } = usePreferences();
  const { clockFormat, weekStartsOn, shadeWeekends, dayStartHour } = preferences;
  const eventDraft = useEventDraft();
  const draft = useDraft((state) => state.draft);
  const timedDraft = draft?.kind === DraftKind.TIMED ? draft : null;
  const days = visibleDays(date, view, weekStartsOn);
  const events = useCalendarEvents(days);
  const showsToday = days.some((day) => isSameDay(day, now));
  const scheduled = todos.filter(isScheduled);
  const nowMinutes = minutesOf(now);
  const shaded = (day: Date) => shadeWeekends && isWeekend(day);
  const startHour = useRef(dayStartHour);
  const isMonth = view === PlannerView.MONTH;

  useFillHours(grid, !isMonth);

  useEffect(() => {
    if (isMonth) return;
    grid.current?.scrollTo({ top: HOUR_HEIGHT_PX * startHour.current - SCROLL_TOP_OFFSET_PX });
  }, [isMonth]);

  return (
    <main className="flex min-h-0 min-w-0 flex-col">
      <CalendarBar
        now={now}
        date={date}
        view={view}
        weekStartsOn={weekStartsOn}
        onDateChange={onDateChange}
        onViewChange={onViewChange}
      />
      {isMonth ? (
        <MonthPane
          scheduled={scheduled}
          events={events}
          date={date}
          now={now}
          actions={actions}
          onOpenDay={onOpenDay}
          dnd={dnd}
        />
      ) : (
        <TimeGrid
          ref={grid}
          days={GRID_DAYS_BY_VIEW[view]}
          className={cn(
            "flex-1",
            GUTTER_BY_CLOCK[clockFormat],
            timedDraft?.selecting && "select-none",
          )}
        >
          <TimeGridHeader>
            <TimeGridDays>
              <TimeGridTimezone>{formatTimezone(now)}</TimeGridTimezone>
              {days.map((day) => (
                <TimeGridDay
                  key={day.toISOString()}
                  weekday={formatWeekday(day)}
                  date={formatDayOfMonth(day)}
                  today={isSameDay(day, now)}
                  weekend={shaded(day)}
                />
              ))}
            </TimeGridDays>
            <AllDayRow chips={allDayChips(events, days)} />
          </TimeGridHeader>
          <TimeGridBody>
            <TimeGridGutter
              format={(hour) => formatHour(hour, clockFormat)}
              now={
                showsToday
                  ? { minutes: nowMinutes, label: formatClock(now, clockFormat) }
                  : undefined
              }
              marks={dropMarks(dnd.drag, clockFormat)}
            />
            {days.map((day) => (
              <DroppableColumn
                key={day.toISOString()}
                day={day}
                register={dnd.registerColumn}
                weekend={shaded(day)}
                onPointerDown={(event) => eventDraft.begin(day, event)}
              >
                <DayBlocks
                  todos={scheduled.filter((todo) => isSameDay(todo.scheduledAt, day))}
                  segments={segmentsOn(events, day)}
                  actions={actions}
                />
                <DropOutline drag={dnd.drag} day={day} scheduled={scheduled} />
                {timedDraft && isSameDay(timedDraft.day, day) && (
                  <EventDraftBlock
                    day={timedDraft.day}
                    start={timedDraft.start}
                    end={timedDraft.end}
                  />
                )}
              </DroppableColumn>
            ))}
            {showsToday && <TimeGridNow minutes={nowMinutes} />}
          </TimeGridBody>
        </TimeGrid>
      )}
      <EventPopover />
      <DraftComposer />
    </main>
  );
}
