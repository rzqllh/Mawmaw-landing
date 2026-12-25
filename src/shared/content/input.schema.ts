import { z } from "zod";

export const entityIdSchema = z.string().min(1);
export const entitySlugSchema = z.string().min(1);
export const formDataSchema = z.instanceof(FormData);
export const reorderSchema = z.object({
  items: z.array(z.object({ id: entityIdSchema, sortOrder: z.number().int() })),
  model: z.enum(["Project", "Service"]),
});
export const inboxLimitSchema = z.number().int();
export const inboxStatusSchema = z.enum(["NEW", "READ", "RESPONDED"]);
