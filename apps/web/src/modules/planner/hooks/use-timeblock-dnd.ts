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
import { useCallback, useEffect, useRef, useState } from "react";

import type { ClockFormat } from "@/constants/preference";

import {
  CHIP_OFFSET_PX,
  DRAG_ANNOUNCEMENTS,
  DRAG_THRESHOLD_PX,
  DragKind,
  HOUR_HEIGHT_PX,
  MIN_DURATION_MINUTES,
  MINUTES_PER_DAY,
  MINUTES_PER_HOUR,
  SNAP_MINUTES,
} from "../constants";
import { atMinutes, formatClock, formatWeekday, minutesOf, toDayKey } from "../lib/dates";
import { columnDataOf, dragDataOf, type DragData } from "../lib/dnd";
import type { TodoActions } from "../types";

export type DragTarget = { day: Date; start: number; duration: number };

export type DragState = DragData & { target: DragTarget | null };

const SNAP_STEP_PX = (HOUR_HEIGHT_PX * SNAP_MINUTES) / MINUTES_PER_HOUR;

const KEYBOARD_CODES = {
  start: [KeyboardCode.Space],
  cancel: [KeyboardCode.Esc],
  end: [KeyboardCode.Space, KeyboardCode.Enter, KeyboardCode.Tab],
};

const snap = (minutes: number) => Math.round(minutes / SNAP_MINUTES) * SNAP_MINUTES;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const minutesAt = (element: HTMLElement, y: number) =>
  ((y - element.getBoundingClientRect().top) / HOUR_HEIGHT_PX) * MINUTES_PER_HOUR;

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
  { blockMinutes, clockFormat }: { blockMinutes: number; clockFormat: ClockFormat },
) {
  const [drag, setDrag] = useState<DragState | null>(null);
  const columns = useRef(new Map<string, HTMLElement>());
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

  const sortedColumns = () =>
    [...columns.current.values()]
      .map((element) => element.getBoundingClientRect())
      .toSorted((a, b) => a.left - b.left);

  const coordinateGetter: KeyboardCoordinateGetter = (event, { currentCoordinates }) => {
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
        return { x: currentCoordinates.x, y: currentCoordinates.y + SNAP_STEP_PX };
      case KeyboardCode.Up:
        return { x: currentCoordinates.x, y: currentCoordinates.y - SNAP_STEP_PX };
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
    const column = columnDataOf(event.over);
    if (!data || !column) return null;
    const element = columns.current.get(toDayKey(column.day));
    const rect = event.active.rect.current.translated;
    const live = pointer.current;
    if (!element || !rect) return null;

    const duration = data.todo.duration ?? blockMinutes;
    if (data.kind === DragKind.RESIZE) {
      const scheduled = data.todo.scheduledAt;
      if (!scheduled) return null;
      const y = live ? live.y : rect.bottom;
      const from = minutesOf(scheduled);
      const end = clamp(snap(minutesAt(element, y)), from + MIN_DURATION_MINUTES, MINUTES_PER_DAY);
      return { day: scheduled, start: from, duration: end - from };
    }

    const y = live ? live.y : rect.top;
    const offset = live ? grabOffset.current : 0;
    return {
      day: column.day,
      start: clamp(snap(minutesAt(element, y) - offset), 0, MINUTES_PER_DAY - duration),
      duration,
    };
  };

  const onDragStart = ({ active, activatorEvent }: DragStartEvent) => {
    const data = dragDataOf(active);
    if (!data) return;
    const start = pointerOf(activatorEvent);
    trackPointer(start);
    const scheduled = data.todo.scheduledAt;
    const own = scheduled ? columns.current.get(toDayKey(scheduled)) : undefined;
    grabOffset.current =
      data.kind === DragKind.MOVE && start && scheduled && own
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

  const titleOf = (active: DragStartEvent["active"]) => dragDataOf(active)?.todo.text ?? "";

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
    context: {
      sensors,
      collisionDetection,
      onDragStart,
      onDragMove,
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
