import { ORPCError } from "@orpc/server";

import type { TodoRepository } from "../repositories/todo.repository";
import type {
  CreateTodoInput,
  TodoIdInput,
  ToggleTodoInput,
  UpdateTodoInput,
} from "../dto/todo.dto";

/** Todo business logic; userId is passed per call, never stored. */
export class TodoService {
  constructor(private readonly todos: TodoRepository) {}

  getAll(userId: string) {
    return this.todos.getAll(userId);
  }

  create(userId: string, input: CreateTodoInput) {
    return this.todos.create(userId, input);
  }

  async update(userId: string, { id, ...patch }: UpdateTodoInput) {
    const todo = await this.todos.update(userId, id, patch);
    if (!todo) throw new ORPCError("NOT_FOUND", { message: "Todo not found" });
    return todo;
  }

  async toggle(userId: string, input: ToggleTodoInput) {
    const todo = await this.todos.toggle(userId, input.id, input.completed);
    if (!todo) throw new ORPCError("NOT_FOUND", { message: "Todo not found" });
    return todo;
  }

  async delete(userId: string, input: TodoIdInput) {
    const todo = await this.todos.delete(userId, input.id);
    if (!todo) throw new ORPCError("NOT_FOUND", { message: "Todo not found" });
    return todo;
  }
}
