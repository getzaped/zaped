import { FALLBACK_TASK_COLOR } from "../constants";
import type { List, Todo } from "../types";

export const colorOf = (todo: Todo, listsById: Map<string, List>) =>
  listsById.get(todo.listId)?.color ?? FALLBACK_TASK_COLOR;
