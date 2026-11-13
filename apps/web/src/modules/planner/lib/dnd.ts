import type { Active, Over } from "@dnd-kit/core";

import { DND_ID_PREFIX, type DragKind } from "../constants";
import type { Todo } from "../types";

export type DragData = { kind: DragKind; todo: Todo };

export type ColumnData = { day: Date };

export const dndId = (prefix: (typeof DND_ID_PREFIX)[keyof typeof DND_ID_PREFIX], todo: Todo) =>
  `${prefix}-${todo.id}`;

export const dragDataOf = (active: Active | null) =>
  (active?.data.current as DragData | undefined) ?? null;

export const columnDataOf = (over: Over | null) =>
  (over?.data.current as ColumnData | undefined) ?? null;
