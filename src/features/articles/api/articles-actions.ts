"use server";

import * as controller from "@/server/modules/articles";

export async function createArticle(formData: FormData) {
  return controller.createArticle(formData);
}
export async function updateArticle(id: string, formData: FormData) {
  return controller.updateArticle(id, formData);
}
export async function deleteArticle(id: string) {
  return controller.deleteArticle(id);
}
export async function previewArticle(slug: string) {
  return controller.previewArticle(slug);
}
export async function listAdminArticles() {
  return controller.listAdminArticles();
}
export async function getAdminArticle(id: string) {
  return controller.getAdminArticle(id);
}
