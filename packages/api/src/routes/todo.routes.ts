import { protectedProcedure } from "../app/procedures";
import { createTodoInput, todoIdInput, toggleTodoInput } from "../dto/todo.dto";
import type { TodoService } from "../services/todo.service";

export function todoRoutes(todos: TodoService) {
  return {
    getAll: protectedProcedure.handler(({ context }) => todos.list(context.session.user.id)),
    create: protectedProcedure
      .input(createTodoInput)
      .handler(({ input, context }) => todos.create(context.session.user.id, input)),
    toggle: protectedProcedure
      .input(toggleTodoInput)
      .handler(({ input, context }) => todos.toggle(context.session.user.id, input)),
    delete: protectedProcedure
      .input(todoIdInput)
      .handler(({ input, context }) => todos.remove(context.session.user.id, input)),
  };
}
