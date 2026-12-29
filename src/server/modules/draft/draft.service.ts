import { createHash, timingSafeEqual } from "node:crypto";
import { draftInputSchema, draftDestinationSchema, draftExitSchema } from "./draft.schema.ts";
import { sanitizeInternalRedirect } from "../../../lib/navigation.ts";

export function authorizeDraft(input: unknown, expected: string | undefined) {
  const parsed = draftInputSchema.safeParse(input);
  if (!parsed.success || !parsed.data.secret || !expected) return null;
  const digest = (text:string) => createHash("sha256").update(text).digest();
  if (!timingSafeEqual(digest(parsed.data.secret),digest(expected))) return null;
  const target = draftDestinationSchema.safeParse(parsed.data);
  return target.success ? `/${target.data.type}s/${target.data.slug}` : "/";
}
export function draftExitTarget(input: unknown) {
  const parsed = draftExitSchema.safeParse(input);
  return sanitizeInternalRedirect(parsed.success?parsed.data:null);
}
