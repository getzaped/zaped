import z from "zod";

export const healthOutput = z.string();

export const privateDataOutput = z.object({
  message: z.string(),
  user: z.object({ id: z.string(), name: z.string(), email: z.string() }),
});
