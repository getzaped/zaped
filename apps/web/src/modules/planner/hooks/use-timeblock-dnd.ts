import {
  KeyboardCode,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type DragEndEvent,
  type DragMoveEvent,
  type DragStartEvent,
  type KeyboardCoordinateGetter,
  type Modifier,
} from "@dnd-kit/core";
import { addMinutes } from "date-fns";
import { useCallback, useEffect, useRef, useState } from "react";

import type { ClockFormat } from "@/constants/preference";

import {
  CHIP_OFFSET_PX,
  DRAG_ANNOUNCEMENTS,
  DRAG_THRESHOLD_PX,
  DAYS_PER_WEEK,
  DragKind,
  DropZone,
  MIN_DURATION_MINUTES,
  MINUTES_PER_DAY,
  MINUTES_PER_HOUR,
} from "../constants";
import { atMinutes, formatClock, formatWeekday, minutesOf, toDayKey } from "../lib/dates";
import {
  dragDataOf,
  dragDurationOf,
  dragStartOf,
  dragTitleOf,
  dropDataOf,
  isEventDrag,
  isMoveDrag,
  isResizeDrag,
  type DragData,
} from "../lib/dnd";
import { clamp, minutesAt, snap, snapStepPx } from "../lib/grid";
import type { TimedCalendarEvent, TodoActions } from "../types";

export type DragTarget = { day: Date; start: number; duration: number };

export type DragState = DragData & { target: DragTarget | null };

const KEYBOARD_CODES = {
  start: [KeyboardCode.Space],
  cancel: [KeyboardCode.Esc],
  end: [KeyboardCode.Space, KeyboardCode.Enter, KeyboardCode.Tab],
};

const CELL_STEPS: Partial<Record<string, number>> = {
  [KeyboardCode.Right]: 1,
  [KeyboardCode.Left]: -1,
  [KeyboardCode.Down]: DAYS_PER_WEEK,
  [KeyboardCode.Up]: -DAYS_PER_WEEK,
};

const originOf = (rect: DOMRect) => ({ x: rect.left, y: rect.top });

const contains = (rect: DOMRect, point: { x: number; y: number }) =>
  point.x >= rect.left && point.x < rect.right && point.y >= rect.top && point.y < rect.bottom;

const pointerOf = (event: Event | null) =>
  event instanceof MouseEvent ? { x: event.clientX, y: event.clientY } : null;

const describeSlot = (target: DragTarget, clock: ClockFormat) =>
  `${formatWeekday(target.day)} ${formatClock(atMinutes(target.day, target.start), clock)}`;

const collisionDetection: CollisionDetection = (args) => {
  const hits = pointerWithin(args);
  return hits.length > 0 ? hits : rectIntersection(args);
};

export const chipAtPointer: Modifier = ({ transform, activatorEvent, activeNodeRect }) => {
  const pointer = pointerOf(activatorEvent);
  if (!pointer || !activeNodeRect) return transform;
  return {
    ...transform,
    x: transform.x + pointer.x - activeNodeRect.left + CHIP_OFFSET_PX.X,
    y: transform.y + pointer.y - activeNodeRect.top + CHIP_OFFSET_PX.Y,
  };
};

export function useTimeblockDnd(
  actions: TodoActions,
  {
    blockMinutes,
    clockFormat,
    dayStartHour,
  }: { blockMinutes: number; clockFormat: ClockFormat; dayStartHour: number },
  moveEvent: (event: TimedCalendarEvent, startsAt: Date, endsAt: Date) => void,
) {
  const [drag, setDrag] = useState<DragState | null>(null);
  const columns = useRef(new Map<string, HTMLElement>());
  const days = useRef(new Map<string, HTMLElement>());
  const grabOffset = useRef(0);
  const latestTarget = useRef<DragTarget | null>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const stopTracking = useRef<(() => void) | null>(null);

  const trackPointer = (start: { x: number; y: number } | null) => {
    stopTracking.current?.();
    pointer.current = start;
    if (!start) return;
    const onMove = (event: PointerEvent) => {
      pointer.current = { x: event.clientX, y: event.clientY };
    };
    window.addEventListener("pointermove", onMove, { capture: true });
    stopTracking.current = () => {
      window.removeEventListener("pointermove", onMove, { capture: true });
      stopTracking.current = null;
    };
  };

  useEffect(() => () => stopTracking.current?.(), []);

  const registerColumn = useCallback((day: Date, element: HTMLElement) => {
    const key = toDayKey(day);
    columns.current.set(key, element);
    return () => {
      columns.current.delete(key);
    };
  }, []);

  const registerDay = useCallback((day: Date, element: HTMLElement) => {
    const key = toDayKey(day);
    days.current.set(key, element);
    return () => {
      days.current.delete(key);
    };
  }, []);

  const dayCellAt: KeyboardCoordinateGetter = (event, { currentCoordinates }) => {
    const offset = CELL_STEPS[event.code];
    if (offset === undefined) return undefined;
    const cells = [...days.current.entries()].toSorted(([a], [b]) => a.localeCompare(b));
    const inside = cells.findIndex(([, element]) =>
      contains(element.getBoundingClientRect(), currentCoordinates),
    );
    const today = cells.findIndex(([key]) => key === toDayKey(new Date()));
    const from = inside >= 0 ? inside : Math.max(today, 0);
    const next = cells[clamp(from + offset, 0, cells.length - 1)];
    return next ? originOf(next[1].getBoundingClientRect()) : undefined;
  };

  const sortedColumns = () =>
    [...columns.current.values()]
      .map((element) => element.getBoundingClientRect())
      .toSorted((a, b) => a.left - b.left);

  const coordinateGetter: KeyboardCoordinateGetter = (event, args) => {
    if (days.current.size > 0) return dayCellAt(event, args);
    const { currentCoordinates } = args;
    const rects = sortedColumns();
    const first = rects[0];
    if (!first) return undefined;
    const index = rects.findIndex(
      (rect) => currentCoordinates.x >= rect.left && currentCoordinates.x < rect.right,
    );
    if (index < 0) return { x: first.left, y: currentCoordinates.y };
    const columnAt = (offset: number) => rects[clamp(index + offset, 0, rects.length - 1)];
    switch (event.code) {
      case KeyboardCode.Right:
        return { x: columnAt(1)?.left ?? currentCoordinates.x, y: currentCoordinates.y };
      case KeyboardCode.Left:
        return { x: columnAt(-1)?.left ?? currentCoordinates.x, y: currentCoordinates.y };
      case KeyboardCode.Down:
        return {
          x: currentCoordinates.x,
          y: currentCoordinates.y + snapStepPx(rects[index] ?? first),
        };
      case KeyboardCode.Up:
        return {
          x: currentCoordinates.x,
          y: currentCoordinates.y - snapStepPx(rects[index] ?? first),
        };
      default:
        return undefined;
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: DRAG_THRESHOLD_PX } }),
    useSensor(KeyboardSensor, { coordinateGetter, keyboardCodes: KEYBOARD_CODES }),
  );

  const targetFor = (event: DragMoveEvent): DragTarget | null => {
    const data = dragDataOf(event.active);
    const drop = dropDataOf(event.over);
    if (!data || !drop) return null;
    const duration = dragDurationOf(data, blockMinutes);
    if (drop.zone === DropZone.DAY) {
      if (isResizeDrag(data) || isEventDrag(data)) return null;
      const scheduled = data.todo.scheduledAt;
      const start = scheduled ? minutesOf(scheduled) : dayStartHour * MINUTES_PER_HOUR;
      return { day: drop.day, start: clamp(start, 0, MINUTES_PER_DAY - duration), duration };
    }
    const element = columns.current.get(toDayKey(drop.day));
    const rect = event.active.rect.current.translated;
    const live = pointer.current;
    if (!element || !rect) return null;

    if (isResizeDrag(data)) {
      const scheduled = dragStartOf(data);
      if (!scheduled) return null;
      const y = live ? live.y : rect.bottom;
      const from = minutesOf(scheduled);
      const end = clamp(snap(minutesAt(element, y)), from + MIN_DURATION_MINUTES, MINUTES_PER_DAY);
      return { day: scheduled, start: from, duration: end - from };
    }

    const y = live ? live.y : rect.top;
    const offset = live ? grabOffset.current : 0;
    return {
      day: drop.day,
      start: clamp(snap(minutesAt(element, y) - offset), 0, MINUTES_PER_DAY - duration),
      duration,
    };
  };

  const onDragStart = ({ active, activatorEvent }: DragStartEvent) => {
    const data = dragDataOf(active);
    if (!data) return;
    const start = pointerOf(activatorEvent);
    trackPointer(start);
    const scheduled = dragStartOf(data);
    const own = scheduled ? columns.current.get(toDayKey(scheduled)) : undefined;
    grabOffset.current =
      isMoveDrag(data) && start && scheduled && own
        ? minutesAt(own, start.y) - minutesOf(scheduled)
        : 0;
    latestTarget.current = null;
    setDrag({ ...data, target: null });
  };

  const onDragMove = (event: DragMoveEvent) => {
    const data = dragDataOf(event.active);
    if (!data) return;
    const target = targetFor(event);
    latestTarget.current = target;
    setDrag({ ...data, target });
  };

  const onDragEnd = ({ active }: DragEndEvent) => {
    const data = dragDataOf(active);
    const target = latestTarget.current;
    trackPointer(null);
    setDrag(null);
    if (!data || !target) return;
    if (isEventDrag(data)) {
      const startsAt = atMinutes(target.day, target.start);
      moveEvent(data.event, startsAt, addMinutes(startsAt, target.duration));
      return;
    }
    if (data.kind === DragKind.RESIZE) {
      actions.update(data.todo, { duration: target.duration });
      return;
    }
    actions.update(data.todo, {
      scheduledAt: atMinutes(target.day, target.start),
      duration: target.duration,
    });
  };

  const onDragCancel = () => {
    trackPointer(null);
    setDrag(null);
  };

  const titleOf = (active: DragStartEvent["active"]) => {
    const data = dragDataOf(active);
    return data ? dragTitleOf(data) : "";
  };

  const announcements: Announcements = {
    onDragStart: ({ active }) => DRAG_ANNOUNCEMENTS.PICKED_UP(titleOf(active)),
    onDragOver: ({ active }) => {
      const target = latestTarget.current;
      return target
        ? DRAG_ANNOUNCEMENTS.OVER(titleOf(active), describeSlot(target, clockFormat))
        : DRAG_ANNOUNCEMENTS.OUTSIDE(titleOf(active));
    },
    onDragEnd: ({ active }) => {
      const target = latestTarget.current;
      return target
        ? DRAG_ANNOUNCEMENTS.DROPPED(titleOf(active), describeSlot(target, clockFormat))
        : DRAG_ANNOUNCEMENTS.NOT_DROPPED(titleOf(active));
    },
    onDragCancel: ({ active }) => DRAG_ANNOUNCEMENTS.CANCELLED(titleOf(active)),
  };

  return {
    drag,
    registerColumn,
    registerDay,
    context: {
      sensors,
      collisionDetection,
      onDragStart,
      onDragMove,
      onDragOver: onDragMove,
      onDragEnd,
      onDragCancel,
      accessibility: {
        announcements,
        screenReaderInstructions: { draggable: DRAG_ANNOUNCEMENTS.INSTRUCTIONS },
      },
    },
  };
}

export type TimeblockDnd = ReturnType<typeof useTimeblockDnd>;
