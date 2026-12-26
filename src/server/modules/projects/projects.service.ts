import type { ProjectInput,ProjectUpdateInput } from "@/shared/content";
import { insertProject, replaceProject, removeProject, findProjectSlug, readProject, listAdminProjects } from "./projects.repository";

export async function create(data: ProjectInput) { await insertProject(data); }
export async function update(id: string, data: ProjectUpdateInput) { await replaceProject(id, data); }
export async function remove(id: string) { await removeProject(id); }
export async function preview(slug: string) {
  const project = await findProjectSlug(slug);
  if (!project) throw new Error("Project not found");
  return project.slug;
}
export const getAdmin = readProject;
export const listAdmin = listAdminProjects;
