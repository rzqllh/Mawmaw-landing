"use server";

import * as controller from "@/server/modules/inbox";
import type { ContactStatus } from "@/shared/db-types";

export async function getSubmissions(limit = 100) {
  return controller.getSubmissions(limit);
}
export async function getSubmission(id: string) {
  return controller.getSubmission(id);
}
export async function updateSubmissionStatus(id: string, status: ContactStatus) {
  return controller.updateSubmissionStatus(id, status);
}
export async function deleteSubmission(id: string) {
  return controller.deleteSubmission(id);
}
