import { protectedProcedure } from "../app/procedures";
import { createListInput, listIdInput, updateListInput } from "../dto/list.dto";
import type { ListService } from "../services/list.service";

export function listRoutes(lists: ListService) {
  return {
    getAll: protectedProcedure.handler(({ context }) => lists.getAll(context.session.user.id)),
    create: protectedProcedure
      .input(createListInput)
      .handler(({ input, context }) => lists.create(context.session.user.id, input)),
    update: protectedProcedure
      .input(updateListInput)
      .handler(({ input, context }) => lists.update(context.session.user.id, input)),
    delete: protectedProcedure
      .input(listIdInput)
      .handler(({ input, context }) => lists.delete(context.session.user.id, input)),
  };
}
