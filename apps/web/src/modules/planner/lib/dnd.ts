import type { Active, Over } from "@dnd-kit/core";
import { differenceInMinutes } from "date-fns";

import { DND_ID_PREFIX, DragKind, DropZone } from "../constants";
import type { TimedCalendarEvent, Todo } from "../types";
import { eventTitle } from "./events";

export type TaskDragData = {
  kind: DragKind.SCHEDULE | DragKind.MOVE | DragKind.RESIZE;
  todo: Todo;
};

export type EventDragData = {
  kind: DragKind.EVENT_MOVE | DragKind.EVENT_RESIZE;
  event: TimedCalendarEvent;
};

export type DragData = TaskDragData | EventDragData;

export type DropData = { zone: DropZone; day: Date };

const TASK_KINDS: ReadonlySet<unknown> = new Set([
  DragKind.SCHEDULE,
  DragKind.MOVE,
  DragKind.RESIZE,
]);

const EVENT_KINDS: ReadonlySet<unknown> = new Set([DragKind.EVENT_MOVE, DragKind.EVENT_RESIZE]);

const DROP_ZONES: ReadonlySet<unknown> = new Set(Object.values(DropZone));

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isDragData = (value: unknown): value is DragData =>
  isRecord(value) &&
  ((TASK_KINDS.has(value.kind) && isRecord(value.todo)) ||
    (EVENT_KINDS.has(value.kind) && isRecord(value.event)));

const isDropData = (value: unknown): value is DropData =>
  isRecord(value) && DROP_ZONES.has(value.zone) && value.day instanceof Date;

export const isEventDrag = (data: DragData): data is EventDragData =>
  data.kind === DragKind.EVENT_MOVE || data.kind === DragKind.EVENT_RESIZE;

export const isResizeDrag = (data: DragData) =>
  data.kind === DragKind.RESIZE || data.kind === DragKind.EVENT_RESIZE;

export const isMoveDrag = (data: DragData) =>
  data.kind === DragKind.MOVE || data.kind === DragKind.EVENT_MOVE;

export const dragStartOf = (data: DragData) =>
  isEventDrag(data) ? data.event.startsAt : data.todo.scheduledAt;

export const dragDurationOf = (data: DragData, fallback: number) =>
  isEventDrag(data)
    ? differenceInMinutes(data.event.endsAt, data.event.startsAt)
    : (data.todo.duration ?? fallback);

export const dragTitleOf = (data: DragData) =>
  isEventDrag(data) ? eventTitle(data.event) : data.todo.text;

export const dndId = (prefix: (typeof DND_ID_PREFIX)[keyof typeof DND_ID_PREFIX], todo: Todo) =>
  `${prefix}-${todo.id}`;

export const dndEventId = (
  prefix: (typeof DND_ID_PREFIX)[keyof typeof DND_ID_PREFIX],
  event: TimedCalendarEvent,
) => `${prefix}-${event.id}`;

export const dragDataOf = (active: Active | null) => {
  const data = active?.data.current;
  return isDragData(data) ? data : null;
};

export const draggedTaskOf = (active: Active | null) => {
  const data = dragDataOf(active);
  return data && !isEventDrag(data) ? data.todo : null;
};

export const draggedEventOf = (active: Active | null) => {
  const data = dragDataOf(active);
  return data && isEventDrag(data) ? data.event : null;
};

export const dropDataOf = (over: Over | null) => {
  const data = over?.data.current;
  return isDropData(data) ? data : null;
};
