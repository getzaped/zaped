import z from "zod";

const todoId = z.number().int().positive();

export const createTodoInput = z.object({ text: z.string().trim().min(1).max(500) });
export const toggleTodoInput = z.object({ id: todoId, completed: z.boolean() });
export const todoIdInput = z.object({ id: todoId });

export type CreateTodoInput = z.infer<typeof createTodoInput>;
export type ToggleTodoInput = z.infer<typeof toggleTodoInput>;
export type TodoIdInput = z.infer<typeof todoIdInput>;
