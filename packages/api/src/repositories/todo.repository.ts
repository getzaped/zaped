import type { Database } from "@zaped/db";
import { todo } from "@zaped/db/schema/todo";
import { and, eq } from "drizzle-orm";

import type { CreateTodoInput, UpdateTodoInput } from "../dto/todo.dto";

/** Data access for todos. Every query is scoped to the owning user. */
export class TodoRepository {
  constructor(private readonly db: Database) {}

  getAll(userId: string) {
    return this.db.select().from(todo).where(eq(todo.userId, userId)).orderBy(todo.id);
  }

  async create(userId: string, input: CreateTodoInput) {
    const [row] = await this.db
      .insert(todo)
      .values({ ...input, userId })
      .returning();
    return row;
  }

  /** Returns undefined when the todo doesn't exist or isn't the user's. */
  async update(userId: string, id: number, patch: Omit<UpdateTodoInput, "id">) {
    const [row] = await this.db
      .update(todo)
      .set(patch)
      .where(and(eq(todo.id, id), eq(todo.userId, userId)))
      .returning();
    return row;
  }

  /** Returns undefined when the todo doesn't exist or isn't the user's. */
  async toggle(userId: string, id: number, completed: boolean) {
    const [row] = await this.db
      .update(todo)
      .set({ completed })
      .where(and(eq(todo.id, id), eq(todo.userId, userId)))
      .returning();
    return row;
  }

  /** Returns undefined when the todo doesn't exist or isn't the user's. */
  async delete(userId: string, id: number) {
    const [row] = await this.db
      .delete(todo)
      .where(and(eq(todo.id, id), eq(todo.userId, userId)))
      .returning();
    return row;
  }
}
