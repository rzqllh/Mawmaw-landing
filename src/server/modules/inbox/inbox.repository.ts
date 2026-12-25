import { db } from "@/server/db";
import type { ContactStatus } from "@prisma/client";

export const listSubmissions = (take: number) => db.contactSubmission.findMany({take,orderBy:{createdAt:"desc"}});
export const findSubmission = (id: string) => db.contactSubmission.findUnique({where:{id}});
export const setSubmissionStatus = (id: string,status:ContactStatus) => db.contactSubmission.update({where:{id},data:{status}});
export const removeSubmission = (id: string) => db.contactSubmission.delete({where:{id}});
