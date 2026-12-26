"use server";

import * as controller from "@/server/modules/projects";

export async function createProject(formData: FormData) {
  return controller.createProject(formData);
}
export async function updateProject(id: string, formData: FormData) {
  return controller.updateProject(id, formData);
}
export async function deleteProject(id: string) {
  return controller.deleteProject(id);
}
export async function previewProject(slug: string) {
  return controller.previewProject(slug);
}
export async function listAdminProjects() {
  return controller.listAdminProjects();
}
export async function getAdminProject(id: string) {
  return controller.getAdminProject(id);
}
