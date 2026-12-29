import { z } from "zod";
export const draftInputSchema = z.object({secret:z.string().nullable(),slug:z.string().nullable(),type:z.string().nullable()});
export const draftDestinationSchema = z.object({type:z.enum(["project","article"]),slug:z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)});
export const draftExitSchema = z.string().nullable();
