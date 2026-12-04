import z from "zod";

import { HEX_COLOR_PATTERN, LIST_NAME_MAX_LENGTH } from "../constants/list";

const fields = {
  id: z.uuid(),
  name: z.string().trim().min(1).max(LIST_NAME_MAX_LENGTH),
  color: z.string().regex(HEX_COLOR_PATTERN),
};

export const createListInput = z.object({ name: fields.name, color: fields.color });

export const updateListInput = z
  .object({ id: fields.id, name: fields.name.optional(), color: fields.color.optional() })
  .refine((input) => input.name !== undefined || input.color !== undefined, {
    message: "Nothing to update",
  });

export const listIdInput = z.object({ id: fields.id });

export const listOutput = z.object({
  id: z.uuid(),
  name: z.string(),
  color: z.string(),
  isInbox: z.boolean(),
  createdAt: z.date(),
});

export type CreateListInput = z.infer<typeof createListInput>;
export type UpdateListInput = z.infer<typeof updateListInput>;
export type ListIdInput = z.infer<typeof listIdInput>;
export type ListOutput = z.infer<typeof listOutput>;
