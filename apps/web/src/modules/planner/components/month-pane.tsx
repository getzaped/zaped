import {
  MonthGrid,
  MonthGridBody,
  MonthGridDate,
  MonthGridDay,
  MonthGridEvent,
  MonthGridEventTime,
  MonthGridEventTitle,
  MonthGridMore,
  MonthGridWeekday,
  MonthGridWeekdays,
} from "@zaped/ui/components/month-grid";
import { Popover, PopoverTrigger } from "@zaped/ui/components/popover";
import { compareAsc, format, isSameDay, isSameMonth, isWeekend } from "date-fns";
import { useEffect, useRef, useState } from "react";

import { usePreferences } from "@/shared/hooks/use-preferences";

import { DAYS_PER_WEEK, MONTH_COPY, MONTH_LAYOUT_PX } from "../constants";
import { colorOf } from "../lib/colors";
import { formatClock, formatDayOfMonth, formatWeekday, monthDays, toDayKey } from "../lib/dates";
import { usePlannerLists } from "../lists-context";
import type { ScheduledTodo, TodoActions } from "../types";
import { TaskCardPopup } from "./task-card";

const DAY_LABEL_FORMAT = "EEEE d MMMM";

const chipsThatFit = (rowHeight: number, reserved: number) =>
  Math.max(
    0,
    Math.floor((rowHeight - MONTH_LAYOUT_PX.DAY_CHROME - reserved) / MONTH_LAYOUT_PX.CHIP),
  );

function useRowHeight(weeks: number) {
  const body = useRef<HTMLDivElement>(null);
  const [rowHeight, setRowHeight] = useState(0);

  useEffect(() => {
    const element = body.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setRowHeight(entry.contentRect.height / weeks);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [weeks]);

  return { body, rowHeight };
}

function MonthChip({ todo, actions }: { todo: ScheduledTodo; actions: TodoActions }) {
  const [open, setOpen] = useState(false);
  const color = colorOf(todo, usePlannerLists().listsById);
  const { clockFormat } = usePreferences().preferences;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={<MonthGridEvent color={color} done={todo.completed} data-task-id={todo.id} />}
      >
        <MonthGridEventTime>{formatClock(todo.scheduledAt, clockFormat)}</MonthGridEventTime>
        <MonthGridEventTitle>{todo.text}</MonthGridEventTitle>
      </PopoverTrigger>
      <TaskCardPopup todo={todo} actions={actions} onClose={() => setOpen(false)} />
    </Popover>
  );
}

export function MonthPane({
  scheduled,
  date,
  now,
  actions,
  onOpenDay,
}: {
  scheduled: ScheduledTodo[];
  date: Date;
  now: Date;
  actions: TodoActions;
  onOpenDay: (day: Date) => void;
}) {
  const { weekStartsOn, shadeWeekends } = usePreferences().preferences;
  const days = monthDays(date, weekStartsOn);
  const shaded = (day: Date) => shadeWeekends && isWeekend(day);
  const { body, rowHeight } = useRowHeight(days.length / DAYS_PER_WEEK);
  const fitsAll = chipsThatFit(rowHeight, 0);
  const fitsWithMore = chipsThatFit(rowHeight, MONTH_LAYOUT_PX.MORE);
  const byDay = new Map<string, ScheduledTodo[]>();
  for (const todo of [...scheduled].sort((a, b) => compareAsc(a.scheduledAt, b.scheduledAt))) {
    const key = toDayKey(todo.scheduledAt);
    byDay.set(key, [...(byDay.get(key) ?? []), todo]);
  }

  return (
    <MonthGrid className="flex-1 pb-20">
      <MonthGridWeekdays>
        {days.slice(0, DAYS_PER_WEEK).map((day) => (
          <MonthGridWeekday key={day.toISOString()} weekend={shaded(day)}>
            {formatWeekday(day)}
          </MonthGridWeekday>
        ))}
      </MonthGridWeekdays>
      <MonthGridBody ref={body}>
        {days.map((day) => {
          const todos = byDay.get(toDayKey(day)) ?? [];
          const shown = todos.length <= fitsAll ? todos.length : fitsWithMore;
          const hidden = todos.length - shown;
          const label = MONTH_COPY.OPEN_DAY(format(day, DAY_LABEL_FORMAT));
          return (
            <MonthGridDay
              key={day.toISOString()}
              outside={!isSameMonth(day, date)}
              today={isSameDay(day, now)}
              weekend={shaded(day)}
            >
              <MonthGridDate aria-label={label} onClick={() => onOpenDay(day)}>
                {formatDayOfMonth(day)}
              </MonthGridDate>
              {todos.slice(0, shown).map((todo) => (
                <MonthChip key={todo.id} todo={todo} actions={actions} />
              ))}
              {hidden > 0 && (
                <MonthGridMore onClick={() => onOpenDay(day)}>
                  {MONTH_COPY.MORE(hidden)}
                </MonthGridMore>
              )}
            </MonthGridDay>
          );
        })}
      </MonthGridBody>
    </MonthGrid>
  );
}
