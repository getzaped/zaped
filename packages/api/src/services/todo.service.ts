import { ORPCError } from "@orpc/server";

import type {
  CreateTodoInput,
  TodoIdInput,
  ToggleTodoInput,
  UpdateTodoInput,
} from "../dto/todo.dto";
import type { TodoRepository } from "../repositories/todo.repository";
import type { ListService } from "./list.service";

const TODO_NOT_FOUND = "Todo not found";

/** Todo business logic; userId is passed per call, never stored. */
export class TodoService {
  constructor(
    private readonly todos: TodoRepository,
    private readonly lists: ListService,
  ) {}

  getAll(userId: string) {
    return this.todos.getAll(userId);
  }

  async create(userId: string, { listId, ...input }: CreateTodoInput) {
    const list = listId
      ? await this.lists.assertOwned(userId, listId)
      : await this.lists.ensureInbox(userId);
    const todo = await this.todos.create(userId, { ...input, listId: list.id });
    if (!todo) throw new ORPCError("INTERNAL_SERVER_ERROR");
    return todo;
  }

  async update(userId: string, { id, ...patch }: UpdateTodoInput) {
    if (patch.listId) await this.lists.assertOwned(userId, patch.listId);
    const todo = await this.todos.update(userId, id, patch);
    if (!todo) throw new ORPCError("NOT_FOUND", { message: TODO_NOT_FOUND });
    return todo;
  }

  async toggle(userId: string, input: ToggleTodoInput) {
    const todo = await this.todos.toggle(userId, input.id, input.completed);
    if (!todo) throw new ORPCError("NOT_FOUND", { message: TODO_NOT_FOUND });
    return todo;
  }

  async delete(userId: string, input: TodoIdInput) {
    const todo = await this.todos.delete(userId, input.id);
    if (!todo) throw new ORPCError("NOT_FOUND", { message: TODO_NOT_FOUND });
    return todo;
  }
}
