import z from "zod";

import {
  TODO_DURATION_MAX_MINUTES,
  TODO_DURATION_MIN_MINUTES,
  TODO_TEXT_MAX_LENGTH,
  TodoPriority,
} from "../constants/todo";

const fields = {
  id: z.uuid(),
  listId: z.uuid(),
  text: z.string().trim().min(1).max(TODO_TEXT_MAX_LENGTH),
  dueOn: z.iso.date(),
  scheduledAt: z.coerce.date(),
  duration: z.number().int().min(TODO_DURATION_MIN_MINUTES).max(TODO_DURATION_MAX_MINUTES),
  priority: z.number().int().min(TodoPriority.HIGH).max(TodoPriority.LOW),
};

export const createTodoInput = z.object({
  text: fields.text,
  listId: fields.listId.optional(),
  dueOn: fields.dueOn.optional(),
  scheduledAt: fields.scheduledAt.optional(),
  duration: fields.duration.optional(),
  priority: fields.priority.optional(),
});

export const updateTodoInput = z
  .object({
    id: fields.id,
    text: fields.text.optional(),
    listId: fields.listId.optional(),
    dueOn: fields.dueOn.nullable().optional(),
    scheduledAt: fields.scheduledAt.nullable().optional(),
    duration: fields.duration.nullable().optional(),
    priority: fields.priority.nullable().optional(),
  })
  .refine((input) => Object.entries(input).some(([key, v]) => key !== "id" && v !== undefined), {
    message: "Nothing to update",
  });

export const toggleTodoInput = z.object({ id: fields.id, completed: z.boolean() });
export const todoIdInput = z.object({ id: fields.id });

export const todoOutput = z.object({
  id: z.uuid(),
  text: z.string(),
  completed: z.boolean(),
  dueOn: z.iso.date().nullable(),
  scheduledAt: z.date().nullable(),
  duration: z.number().int().nullable(),
  priority: z.number().int().nullable(),
  createdAt: z.date(),
  listId: z.uuid(),
});

export type CreateTodoInput = z.infer<typeof createTodoInput>;
export type UpdateTodoInput = z.infer<typeof updateTodoInput>;
export type ToggleTodoInput = z.infer<typeof toggleTodoInput>;
export type TodoIdInput = z.infer<typeof todoIdInput>;
export type TodoOutput = z.infer<typeof todoOutput>;
