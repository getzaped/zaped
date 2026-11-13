import { Badge } from "@zaped/ui/components/badge";
import { DateNavPager, DateNavTitle } from "@zaped/ui/components/date-nav";
import { Tabs, TabsList, TabsTrigger } from "@zaped/ui/components/tabs";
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
} from "@zaped/ui/components/time-grid";
import { addDays, addWeeks, getISOWeek, isSameDay, isWeekend } from "date-fns";
import { useEffect, useRef } from "react";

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
  formatClock,
  formatDayOfMonth,
  formatTimezone,
  formatWeekday,
  minutesOf,
  visibleDays,
} from "../lib/dates";
import { isScheduled, type Todo, type TodoActions } from "../types";
import { TaskBlock } from "./task-block";

const STEP_BY_VIEW: Record<PlannerView, (date: Date, amount: number) => Date> = {
  [PlannerView.DAY]: addDays,
  [PlannerView.WEEK]: addWeeks,
};

const GRID_DAYS_BY_VIEW = {
  [PlannerView.DAY]: 1,
  [PlannerView.WEEK]: DAYS_PER_WEEK,
} as const;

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
}: {
  todos: Todo[];
  now: Date;
  date: Date;
  view: PlannerView;
  onDateChange: (date: Date) => void;
  onViewChange: (view: PlannerView) => void;
  actions: TodoActions;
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
      <TimeGrid ref={grid} days={GRID_DAYS_BY_VIEW[view]} className="flex-1">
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
          />
          {days.map((day) => (
            <TimeGridColumn key={day.toISOString()} weekend={isWeekend(day)}>
              {scheduled
                .filter((todo) => isSameDay(todo.scheduledAt, day))
                .map((todo) => (
                  <TaskBlock key={todo.id} todo={todo} actions={actions} />
                ))}
            </TimeGridColumn>
          ))}
          {showsToday && <TimeGridNow minutes={nowMinutes} />}
        </TimeGridBody>
      </TimeGrid>
    </main>
  );
}
