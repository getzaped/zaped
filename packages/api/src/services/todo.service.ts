import { ORPCError } from "@orpc/server";

import type { TodoRepository } from "../repositories/todo.repository";
import type { CreateTodoInput, TodoIdInput, ToggleTodoInput } from "../dto/todo.dto";

/** Todo business logic; userId is passed per call, never stored. */
export class TodoService {
  constructor(private readonly todos: TodoRepository) {}

  list(userId: string) {
    return this.todos.findAllByUser(userId);
  }

  create(userId: string, input: CreateTodoInput) {
    return this.todos.insert(userId, input.text);
  }

  async toggle(userId: string, input: ToggleTodoInput) {
    const todo = await this.todos.setCompleted(userId, input.id, input.completed);
    if (!todo) throw new ORPCError("NOT_FOUND", { message: "Todo not found" });
    return todo;
  }

  async remove(userId: string, input: TodoIdInput) {
    const todo = await this.todos.deleteById(userId, input.id);
    if (!todo) throw new ORPCError("NOT_FOUND", { message: "Todo not found" });
    return todo;
  }
}
