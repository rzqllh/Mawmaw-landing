import { db } from "@/server/db";
import type { ContactSubmissionInput } from "@/shared/contact";

export async function createContactSubmission(data: ContactSubmissionInput) {
  await db().orm.public.ContactSubmission.create(data);
}
