import type { Database } from "@zaped/db";
import { list } from "@zaped/db/schema/list";
import { todo } from "@zaped/db/schema/todo";
import { and, asc, desc, eq } from "drizzle-orm";

import { INBOX_LIST } from "../constants/list";
import type { CreateListInput, UpdateListInput } from "../dto/list.dto";

export class ListRepository {
  constructor(private readonly db: Database) {}

  getAll(userId: string) {
    return this.db
      .select()
      .from(list)
      .where(eq(list.userId, userId))
      .orderBy(desc(list.isInbox), asc(list.createdAt));
  }

  async findOwned(userId: string, id: string) {
    const [row] = await this.db
      .select()
      .from(list)
      .where(and(eq(list.id, id), eq(list.userId, userId)));
    return row;
  }

  async findInbox(userId: string) {
    const [row] = await this.db
      .select()
      .from(list)
      .where(and(eq(list.userId, userId), eq(list.isInbox, true)));
    return row;
  }

  async createInbox(userId: string) {
    await this.db
      .insert(list)
      .values({ userId, name: INBOX_LIST.NAME, color: INBOX_LIST.COLOR, isInbox: true })
      .onConflictDoNothing();
    return this.findInbox(userId);
  }

  async create(userId: string, input: CreateListInput) {
    const [row] = await this.db
      .insert(list)
      .values({ ...input, userId })
      .returning();
    return row;
  }

  async update(userId: string, id: string, patch: Omit<UpdateListInput, "id">) {
    const [row] = await this.db
      .update(list)
      .set(patch)
      .where(and(eq(list.id, id), eq(list.userId, userId)))
      .returning();
    return row;
  }

  deleteMovingTodos(userId: string, id: string, inboxId: string) {
    return this.db.transaction(async (tx) => {
      await tx
        .update(todo)
        .set({ listId: inboxId })
        .where(and(eq(todo.listId, id), eq(todo.userId, userId)));
      const [row] = await tx
        .delete(list)
        .where(and(eq(list.id, id), eq(list.userId, userId)))
        .returning();
      return row;
    });
  }
}
