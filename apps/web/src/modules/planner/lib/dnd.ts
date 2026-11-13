import type { Active, Over } from "@dnd-kit/core";

import { DND_ID_PREFIX, DragKind, DropZone } from "../constants";
import type { Todo } from "../types";

export type DragData = { kind: DragKind; todo: Todo };

export type DropData = { zone: DropZone; day: Date };

const DRAG_KINDS: ReadonlySet<unknown> = new Set(Object.values(DragKind));

const DROP_ZONES: ReadonlySet<unknown> = new Set(Object.values(DropZone));

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isDragData = (value: unknown): value is DragData =>
  isRecord(value) && DRAG_KINDS.has(value.kind) && isRecord(value.todo);

const isDropData = (value: unknown): value is DropData =>
  isRecord(value) && DROP_ZONES.has(value.zone) && value.day instanceof Date;

export const dndId = (prefix: (typeof DND_ID_PREFIX)[keyof typeof DND_ID_PREFIX], todo: Todo) =>
  `${prefix}-${todo.id}`;

export const dragDataOf = (active: Active | null) => {
  const data = active?.data.current;
  return isDragData(data) ? data : null;
};

export const dropDataOf = (over: Over | null) => {
  const data = over?.data.current;
  return isDropData(data) ? data : null;
};
