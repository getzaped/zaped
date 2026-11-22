import z from "zod";

import { protectedProcedure } from "../app/procedures";
import { createListInput, listIdInput, listOutput, updateListInput } from "../dto/list.dto";
import type { ListService } from "../services/list.service";

export function listRoutes(lists: ListService) {
  return {
    getAll: protectedProcedure
      .route({ method: "GET", path: "/lists" })
      .output(z.array(listOutput))
      .handler(({ context }) => lists.getAll(context.session.user.id)),
    create: protectedProcedure
      .route({ method: "POST", path: "/lists" })
      .input(createListInput)
      .output(listOutput)
      .handler(({ input, context }) => lists.create(context.session.user.id, input)),
    update: protectedProcedure
      .route({ method: "PATCH", path: "/lists/{id}" })
      .input(updateListInput)
      .output(listOutput)
      .handler(({ input, context }) => lists.update(context.session.user.id, input)),
    delete: protectedProcedure
      .route({ method: "DELETE", path: "/lists/{id}" })
      .input(listIdInput)
      .output(listOutput)
      .handler(({ input, context }) => lists.delete(context.session.user.id, input)),
  };
}
