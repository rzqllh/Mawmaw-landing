import { db, requireRow } from "@/server/db";
import type { ServiceInput } from "@/shared/content";

export const insertService = (data: ServiceInput) => db().orm.public.Service.create(data);
export const replaceService = (id: string, data: ServiceInput) => requireRow(db().orm.public.Service.where({ id }).updateFirst(data));
export const removeService = (id: string) => requireRow(db().orm.public.Service.where({ id }).deleteFirst());
export const readService = (id: string) => db().orm.public.Service.where({ id }).first();
export const listServices = () => db().orm.public.Service.orderBy(row => row.sortOrder.asc()).all();
