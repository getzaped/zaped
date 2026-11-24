import { useDndContext, useDraggable, useDroppable } from "@dnd-kit/core";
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
import { useEffect, useRef, useState, type ComponentProps } from "react";

import { usePreferences } from "@/shared/hooks/use-preferences";

import {
  DAYS_PER_WEEK,
  DND_ID_PREFIX,
  DragKind,
  DropZone,
  MONTH_COPY,
  MONTH_LAYOUT_PX,
} from "../constants";
import { colorOf } from "../lib/colors";
import { dndId, draggedTaskOf, type DragData, type DropData } from "../lib/dnd";
import {
  atMinutes,
  formatClock,
  formatDayOfMonth,
  formatWeekday,
  minutesOf,
  monthDays,
  toDayKey,
} from "../lib/dates";
import { allDayOn, eventTitle, isDeclined, segmentsOn, type EventSegment } from "../lib/events";
import { PlannerPopoverType, plannerPopover } from "../lib/planner-popover";
import { usePlannerLists } from "../lists-context";
import { DraftKind, useDraft } from "../hooks/use-draft";
import type { TimeblockDnd } from "../hooks/use-timeblock-dnd";
import type { AllDayCalendarEvent, CalendarEvent, ScheduledTodo, TodoActions } from "../types";
import { MonthDraftChip } from "./event-draft-block";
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

enum MonthEntryKind {
  ALL_DAY = "ALL_DAY",
  TIMED = "TIMED",
  TASK = "TASK",
}

type MonthEntry =
  | { kind: MonthEntryKind.ALL_DAY; id: string; start: number; event: AllDayCalendarEvent }
  | { kind: MonthEntryKind.TIMED; id: string; start: number; segment: EventSegment }
  | { kind: MonthEntryKind.TASK; id: string; start: number; todo: ScheduledTodo };

const ALL_DAY_FIRST = -1;

function entriesOn(day: Date, todos: ScheduledTodo[], events: CalendarEvent[]): MonthEntry[] {
  return [
    ...allDayOn(events, day).map((event): MonthEntry => ({
      kind: MonthEntryKind.ALL_DAY,
      id: `event:${event.id}`,
      start: ALL_DAY_FIRST,
      event,
    })),
    ...segmentsOn(events, day).map((segment): MonthEntry => ({
      kind: MonthEntryKind.TIMED,
      id: `event:${segment.event.id}`,
      start: segment.start,
      segment,
    })),
    ...todos.map((todo): MonthEntry => ({
      kind: MonthEntryKind.TASK,
      id: todo.id,
      start: minutesOf(todo.scheduledAt),
      todo,
    })),
  ].sort((a, b) => a.start - b.start);
}

function MonthEventChip({ event, time }: { event: CalendarEvent; time?: string }) {
  return (
    <PopoverTrigger
      handle={plannerPopover}
      payload={{ type: PlannerPopoverType.EVENT, event }}
      render={
        <MonthGridEvent
          color={event.calendarColor}
          done={isDeclined(event)}
          data-event-id={event.id}
        >
          {time && <MonthGridEventTime>{time}</MonthGridEventTime>}
          <MonthGridEventTitle>{eventTitle(event)}</MonthGridEventTitle>
        </MonthGridEvent>
      }
    />
  );
}

function MonthEntryChip({
  entry,
  day,
  actions,
}: {
  entry: MonthEntry;
  day: Date;
  actions: TodoActions;
}) {
  const { clockFormat } = usePreferences().preferences;
  if (entry.kind === MonthEntryKind.TASK) return <MonthChip todo={entry.todo} actions={actions} />;
  if (entry.kind === MonthEntryKind.ALL_DAY) return <MonthEventChip event={entry.event} />;
  return (
    <MonthEventChip
      event={entry.segment.event}
      time={formatClock(atMinutes(day, entry.segment.start), clockFormat)}
    />
  );
}

function MonthChip({ todo, actions }: { todo: ScheduledTodo; actions: TodoActions }) {
  const [open, setOpen] = useState(false);
  const color = colorOf(todo, usePlannerLists().listsById);
  const { clockFormat } = usePreferences().preferences;
  const data: DragData = { kind: DragKind.MOVE, todo };
  const move = useDraggable({ id: dndId(DND_ID_PREFIX.BLOCK, todo), data });
  const isBeingDragged = draggedTaskOf(useDndContext().active)?.id === todo.id;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <MonthGridEvent
            ref={move.setNodeRef}
            {...move.attributes}
            {...move.listeners}
            color={color}
            done={todo.completed}
            dragging={isBeingDragged}
            data-task-id={todo.id}
          />
        }
      >
        <MonthGridEventTime>{formatClock(todo.scheduledAt, clockFormat)}</MonthGridEventTime>
        <MonthGridEventTitle>{todo.text}</MonthGridEventTitle>
      </PopoverTrigger>
      <TaskCardPopup todo={todo} actions={actions} onClose={() => setOpen(false)} />
    </Popover>
  );
}

function DroppableDay({
  day,
  register,
  ...props
}: ComponentProps<typeof MonthGridDay> & {
  day: Date;
  register: TimeblockDnd["registerDay"];
}) {
  const data: DropData = { zone: DropZone.DAY, day };
  const { setNodeRef } = useDroppable({ id: `${DropZone.DAY}-${toDayKey(day)}`, data });

  return (
    <MonthGridDay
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

export function MonthPane({
  scheduled,
  events,
  date,
  now,
  actions,
  onOpenDay,
  dnd,
}: {
  scheduled: ScheduledTodo[];
  events: CalendarEvent[];
  date: Date;
  now: Date;
  actions: TodoActions;
  onOpenDay: (day: Date) => void;
  dnd: TimeblockDnd;
}) {
  const { weekStartsOn, shadeWeekends } = usePreferences().preferences;
  const days = monthDays(date, weekStartsOn);
  const shaded = (day: Date) => shadeWeekends && isWeekend(day);
  const { body, rowHeight } = useRowHeight(days.length / DAYS_PER_WEEK);
  const draft = useDraft((state) => state.draft);
  const draftDay = draft?.kind === DraftKind.MONTH ? draft.day : null;
  const popoverWasOpen = useRef(false);
  const fitsAll = chipsThatFit(rowHeight, 0);
  const fitsWithMore = chipsThatFit(rowHeight, MONTH_LAYOUT_PX.MORE);
  const byDay = new Map<string, ScheduledTodo[]>();
  for (const todo of [...scheduled].sort((a, b) => compareAsc(a.scheduledAt, b.scheduledAt))) {
    const key = toDayKey(todo.scheduledAt);
    byDay.set(key, [...(byDay.get(key) ?? []), todo]);
  }

  return (
    <MonthGrid className="flex-1">
      <MonthGridWeekdays>
        {days.slice(0, DAYS_PER_WEEK).map((day) => (
          <MonthGridWeekday key={day.toISOString()} weekend={shaded(day)}>
            {formatWeekday(day)}
          </MonthGridWeekday>
        ))}
      </MonthGridWeekdays>
      <MonthGridBody ref={body}>
        {days.map((day) => {
          const entries = entriesOn(day, byDay.get(toDayKey(day)) ?? [], events);
          const shown = entries.length <= fitsAll ? entries.length : fitsWithMore;
          const hidden = entries.length - shown;
          const label = MONTH_COPY.OPEN_DAY(format(day, DAY_LABEL_FORMAT));
          return (
            <DroppableDay
              key={day.toISOString()}
              day={day}
              register={dnd.registerDay}
              outside={!isSameMonth(day, date)}
              today={isSameDay(day, now)}
              weekend={shaded(day)}
              target={Boolean(dnd.drag?.target && isSameDay(dnd.drag.target.day, day))}
              onPointerDown={() => {
                popoverWasOpen.current = plannerPopover.isOpen;
              }}
              onClick={(event) => {
                if (event.target !== event.currentTarget || popoverWasOpen.current) return;
                useDraft.getState().set({ kind: DraftKind.MONTH, day });
              }}
            >
              <MonthGridDate aria-label={label} onClick={() => onOpenDay(day)}>
                {formatDayOfMonth(day)}
              </MonthGridDate>
              {entries.slice(0, shown).map((entry) => (
                <MonthEntryChip key={entry.id} entry={entry} day={day} actions={actions} />
              ))}
              {draftDay && isSameDay(draftDay, day) && <MonthDraftChip day={day} />}
              {hidden > 0 && (
                <MonthGridMore onClick={() => onOpenDay(day)}>
                  {MONTH_COPY.MORE(hidden)}
                </MonthGridMore>
              )}
            </DroppableDay>
          );
        })}
      </MonthGridBody>
    </MonthGrid>
  );
}
