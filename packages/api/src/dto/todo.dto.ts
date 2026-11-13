import z from "zod";

const todoId = z.number().int().positive();

const fields = {
  text: z.string().trim().min(1).max(500),
  dueOn: z.iso.date(),
  scheduledAt: z.coerce.date(),
  duration: z.number().int().min(5).max(1440),
  priority: z.number().int().min(1).max(3),
};

export const createTodoInput = z.object({
  text: fields.text,
  dueOn: fields.dueOn.optional(),
  scheduledAt: fields.scheduledAt.optional(),
  duration: fields.duration.optional(),
  priority: fields.priority.optional(),
});

export const updateTodoInput = z
  .object({
    id: todoId,
    text: fields.text.optional(),
    dueOn: fields.dueOn.nullable().optional(),
    scheduledAt: fields.scheduledAt.nullable().optional(),
    duration: fields.duration.nullable().optional(),
    priority: fields.priority.nullable().optional(),
  })
  .refine((input) => Object.entries(input).some(([key, v]) => key !== "id" && v !== undefined), {
    message: "Nothing to update",
  });

export const toggleTodoInput = z.object({ id: todoId, completed: z.boolean() });
export const todoIdInput = z.object({ id: todoId });

export type CreateTodoInput = z.infer<typeof createTodoInput>;
export type UpdateTodoInput = z.infer<typeof updateTodoInput>;
export type ToggleTodoInput = z.infer<typeof toggleTodoInput>;
export type TodoIdInput = z.infer<typeof todoIdInput>;
