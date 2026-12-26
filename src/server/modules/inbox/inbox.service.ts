import type { ContactStatus } from "@/shared/db-types";
import { listSubmissions, findSubmission, setSubmissionStatus, removeSubmission } from "./inbox.repository";

export function list(limit: number) { return listSubmissions(Math.min(Math.max(1, limit), 250)); }
export const read = findSubmission;
export const updateStatus = (id: string,status:ContactStatus) => setSubmissionStatus(id,status);
export const remove = removeSubmission;
