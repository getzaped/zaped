import z from "zod";

import { protectedProcedure } from "../app/procedures";
import {
  createTodoInput,
  todoIdInput,
  todoOutput,
  toggleTodoInput,
  updateTodoInput,
} from "../dto/todo.dto";
import type { TodoService } from "../services/todo.service";

export function todoRoutes(todos: TodoService) {
  return {
    getAll: protectedProcedure
      .route({ method: "GET", path: "/todos" })
      .output(z.array(todoOutput))
      .handler(({ context }) => todos.getAll(context.session.user.id)),
    create: protectedProcedure
      .route({ method: "POST", path: "/todos" })
      .input(createTodoInput)
      .output(todoOutput)
      .handler(({ input, context }) => todos.create(context.session.user.id, input)),
    update: protectedProcedure
      .route({ method: "PATCH", path: "/todos/{id}" })
      .input(updateTodoInput)
      .output(todoOutput)
      .handler(({ input, context }) => todos.update(context.session.user.id, input)),
    toggle: protectedProcedure
      .route({ method: "POST", path: "/todos/{id}/toggle" })
      .input(toggleTodoInput)
      .output(todoOutput)
      .handler(({ input, context }) => todos.toggle(context.session.user.id, input)),
    delete: protectedProcedure
      .route({ method: "DELETE", path: "/todos/{id}" })
      .input(todoIdInput)
      .output(todoOutput)
      .handler(({ input, context }) => todos.delete(context.session.user.id, input)),
  };
}
