import { db, requireRow } from "@/server/db";
import type { ContactStatus } from "@/shared/db-types";

export const listSubmissions = (take: number) => db().orm.public.ContactSubmission.orderBy(row => row.createdAt.desc()).limit(take).all();
export const findSubmission = (id: string) => db().orm.public.ContactSubmission.where({ id }).first();
export const setSubmissionStatus = (id: string, status: ContactStatus) => requireRow(db().orm.public.ContactSubmission.where({ id }).updateFirst({ status }));
export const removeSubmission = (id: string) => requireRow(db().orm.public.ContactSubmission.where({ id }).deleteFirst());
