import { db } from "@/lib/db";
import type { ContactSubmissionInput } from "@/shared/contact";

export async function createContactSubmission(data: ContactSubmissionInput) {
  await db.contactSubmission.create({ data });
}
