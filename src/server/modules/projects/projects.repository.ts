import { db, requireRow } from "@/server/db";
import { z } from "zod";
import type { ProjectInput, ProjectUpdateInput } from "@/shared/content";

export const insertProject = (data: ProjectInput) => db().orm.public.Project.create({ ...data, gallery: z.json().parse(JSON.parse(JSON.stringify(data.gallery))) });
export const replaceProject = (id: string, data: ProjectUpdateInput) => requireRow(db().orm.public.Project.where({ id }).updateFirst({ ...data, gallery: z.json().parse(JSON.parse(JSON.stringify(data.gallery))) }));
export const removeProject = (id: string) => requireRow(db().orm.public.Project.where({ id }).deleteFirst());
export const readProject = (id: string) => db().orm.public.Project.where({ id }).first();
export const findProjectSlug = (slug: string) => db().orm.public.Project.where({ slug }).select("slug").first();
export const listAdminProjects = () => db().orm.public.Project.orderBy(row => row.sortOrder.asc())
  .select("id", "title", "category", "featured", "slug", "excerpt", "coverSrc", "year", "status", "createdAt").all();
