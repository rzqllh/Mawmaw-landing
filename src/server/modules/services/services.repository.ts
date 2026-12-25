import { db } from "@/server/db";
import type { ServiceInput } from "@/shared/content";

export const insertService = (data: ServiceInput) => db.service.create({data});
export const replaceService = (id: string, data: ServiceInput) => db.service.update({where:{id},data});
export const removeService = (id: string) => db.service.delete({where:{id}});
export const readService = (id: string) => db.service.findUnique({where:{id}});
export const listServices = () => db.service.findMany({orderBy:{sortOrder:"asc"}});
