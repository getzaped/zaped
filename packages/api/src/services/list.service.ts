import { ORPCError } from "@orpc/server";

import { LIST_ERRORS } from "../constants/list";
import type { CreateListInput, ListIdInput, UpdateListInput } from "../dto/list.dto";
import type { ListRepository } from "../repositories/list.repository";

export class ListService {
  constructor(private readonly lists: ListRepository) {}

  async ensureInbox(userId: string) {
    const inbox = (await this.lists.findInbox(userId)) ?? (await this.lists.createInbox(userId));
    if (!inbox) throw new ORPCError("INTERNAL_SERVER_ERROR");
    return inbox;
  }

  async getAll(userId: string) {
    await this.ensureInbox(userId);
    return this.lists.getAll(userId);
  }

  async assertOwned(userId: string, id: string) {
    const found = await this.lists.findOwned(userId, id);
    if (!found) throw new ORPCError("BAD_REQUEST", { message: LIST_ERRORS.NOT_FOUND });
    return found;
  }

  async create(userId: string, input: CreateListInput) {
    const created = await this.lists.create(userId, input);
    if (!created) throw new ORPCError("INTERNAL_SERVER_ERROR");
    return created;
  }

  async update(userId: string, { id, ...patch }: UpdateListInput) {
    const found = await this.lists.findOwned(userId, id);
    if (!found) throw new ORPCError("NOT_FOUND", { message: LIST_ERRORS.NOT_FOUND });
    if (found.isInbox && patch.name !== undefined && patch.name !== found.name) {
      throw new ORPCError("BAD_REQUEST", { message: LIST_ERRORS.INBOX_RENAME });
    }
    const updated = await this.lists.update(userId, id, patch);
    if (!updated) throw new ORPCError("NOT_FOUND", { message: LIST_ERRORS.NOT_FOUND });
    return updated;
  }

  async delete(userId: string, { id }: ListIdInput) {
    const found = await this.lists.findOwned(userId, id);
    if (!found) throw new ORPCError("NOT_FOUND", { message: LIST_ERRORS.NOT_FOUND });
    if (found.isInbox) throw new ORPCError("BAD_REQUEST", { message: LIST_ERRORS.INBOX_DELETE });
    const inbox = await this.ensureInbox(userId);
    const deleted = await this.lists.deleteMovingTodos(userId, id, inbox.id);
    if (!deleted) throw new ORPCError("NOT_FOUND", { message: LIST_ERRORS.NOT_FOUND });
    return deleted;
  }
}
