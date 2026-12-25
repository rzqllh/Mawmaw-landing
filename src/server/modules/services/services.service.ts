import { insertService, replaceService, removeService, readService, listServices } from "./services.repository";
import type { ServiceInput } from "@/shared/content";

export async function create(data: ServiceInput) { await insertService(data); }
export async function update(id: string, data: ServiceInput) { await replaceService(id, data); }
export async function remove(id: string) { await removeService(id); }
export const getAdmin = readService;
export const listAdmin = listServices;
