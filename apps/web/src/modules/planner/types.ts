import type { client } from "@/shared/lib/orpc";

type TodoClient = typeof client.todo;

export type Todo = Awaited<ReturnType<TodoClient["getAll"]>>[number];

export type ScheduledTodo = Todo & { scheduledAt: Date };

export type NewTodo = Parameters<TodoClient["create"]>[0];

export type TodoPatch = Omit<Parameters<TodoClient["update"]>[0], "id">;

export type TodoActions = {
  create: (todo: NewTodo) => ReturnType<TodoClient["create"]>;
  update: (todo: Todo, patch: TodoPatch) => void;
  toggle: (todo: Todo) => void;
  remove: (todo: Todo) => void;
};

export const isScheduled = (todo: Todo): todo is ScheduledTodo => todo.scheduledAt !== null;
