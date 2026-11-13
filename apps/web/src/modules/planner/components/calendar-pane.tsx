import { useDroppable } from "@dnd-kit/core";
import { Badge } from "@zaped/ui/components/badge";
import { DateNavPager, DateNavTitle } from "@zaped/ui/components/date-nav";
import { Tabs, TabsList, TabsTrigger } from "@zaped/ui/components/tabs";
import {
  TimeGrid,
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
import { addDays, addWeeks, getISOWeek, isSameDay, isWeekend } from "date-fns";
import { useEffect, useRef, type ComponentProps } from "react";

import {
  DAYS_PER_WEEK,
  HOUR_HEIGHT_PX,
  PLANNER_VIEW_OPTIONS,
  PlannerView,
  SCROLL_TO_HOUR,
  SCROLL_TOP_OFFSET_PX,
  WEEK_BADGE_PREFIX,
  WEEK_STARTS_ON,
} from "../constants";
import {
  atMinutes,
  formatClock,
  formatDayOfMonth,
  formatTimezone,
  formatWeekday,
  minutesOf,
  toDayKey,
  visibleDays,
} from "../lib/dates";
import type { DragState, TimeblockDnd } from "../hooks/use-timeblock-dnd";
import type { ColumnData } from "../lib/dnd";
import { findClash, lanesOf } from "../lib/schedule";
import { isScheduled, type ScheduledTodo, type Todo, type TodoActions } from "../types";
import { TaskBlock } from "./task-block";

const STEP_BY_VIEW: Record<PlannerView, (date: Date, amount: number) => Date> = {
  [PlannerView.DAY]: addDays,
  [PlannerView.WEEK]: addWeeks,
};

const GRID_DAYS_BY_VIEW = {
  [PlannerView.DAY]: 1,
  [PlannerView.WEEK]: DAYS_PER_WEEK,
} as const;

function DayBlocks({ todos, actions }: { todos: ScheduledTodo[]; actions: TodoActions }) {
  const lanes = lanesOf(todos);
  return todos.map((todo) => (
    <TaskBlock key={todo.id} todo={todo} actions={actions} lane={lanes.get(todo.id)} />
  ));
}

function DroppableColumn({
  day,
  register,
  ...props
}: ComponentProps<typeof TimeGridColumn> & {
  day: Date;
  register: TimeblockDnd["registerColumn"];
}) {
  const data: ColumnData = { day };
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

function dropMarks(drag: DragState | null) {
  if (!drag?.target) return [];
  const { day, start, duration } = drag.target;
  return [start, start + duration].map((minutes) => ({
    minutes,
    label: formatClock(atMinutes(day, minutes)),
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
  const clash = findClash(scheduled, drag.todo, target);
  return (
    <TimeGridDrop start={target.start} end={target.start + target.duration} clash={clash?.text} />
  );
}

function CalendarBar({
  now,
  date,
  view,
  onDateChange,
  onViewChange,
}: {
  now: Date;
  date: Date;
  view: PlannerView;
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
        weekStartsOn={WEEK_STARTS_ON}
        today={now}
      />
      <Badge>
        {WEEK_BADGE_PREFIX}
        {getISOWeek(date)}
      </Badge>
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
              <TabsTrigger key={value} value={value}>
                {label}
              </TabsTrigger>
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
  actions,
  dnd,
}: {
  todos: Todo[];
  now: Date;
  date: Date;
  view: PlannerView;
  onDateChange: (date: Date) => void;
  onViewChange: (view: PlannerView) => void;
  actions: TodoActions;
  dnd: TimeblockDnd;
}) {
  const grid = useRef<HTMLDivElement>(null);
  const days = visibleDays(date, view);
  const showsToday = days.some((day) => isSameDay(day, now));
  const scheduled = todos.filter(isScheduled);
  const nowMinutes = minutesOf(now);

  useEffect(() => {
    grid.current?.scrollTo({ top: HOUR_HEIGHT_PX * SCROLL_TO_HOUR - SCROLL_TOP_OFFSET_PX });
  }, []);

  return (
    <main className="flex min-h-0 min-w-0 flex-col">
      <CalendarBar
        now={now}
        date={date}
        view={view}
        onDateChange={onDateChange}
        onViewChange={onViewChange}
      />
      <TimeGrid ref={grid} days={GRID_DAYS_BY_VIEW[view]} className="flex-1 pb-20">
        <TimeGridHeader>
          <TimeGridDays>
            <TimeGridTimezone>{formatTimezone(now)}</TimeGridTimezone>
            {days.map((day) => (
              <TimeGridDay
                key={day.toISOString()}
                weekday={formatWeekday(day)}
                date={formatDayOfMonth(day)}
                today={isSameDay(day, now)}
                weekend={isWeekend(day)}
              />
            ))}
          </TimeGridDays>
        </TimeGridHeader>
        <TimeGridBody>
          <TimeGridGutter
            now={showsToday ? { minutes: nowMinutes, label: formatClock(now) } : undefined}
            marks={dropMarks(dnd.drag)}
          />
          {days.map((day) => (
            <DroppableColumn
              key={day.toISOString()}
              day={day}
              register={dnd.registerColumn}
              weekend={isWeekend(day)}
            >
              <DayBlocks
                todos={scheduled.filter((todo) => isSameDay(todo.scheduledAt, day))}
                actions={actions}
              />
              <DropOutline drag={dnd.drag} day={day} scheduled={scheduled} />
            </DroppableColumn>
          ))}
          {showsToday && <TimeGridNow minutes={nowMinutes} />}
        </TimeGridBody>
      </TimeGrid>
    </main>
  );
}
