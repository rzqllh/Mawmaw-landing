import type { ArticleInput } from "@/shared/content";
import { insertArticle, replaceArticle, removeArticle, readArticle, findArticleSlug, listAdminArticles } from "./articles.repository";

export async function create(data: ArticleInput) { await insertArticle(data); }
export async function update(id: string, data: ArticleInput) {
  const previous = await readArticle(id);
  await replaceArticle(id, data);
  return previous;
}
export async function remove(id: string) {
  const previous = await readArticle(id);
  await removeArticle(id);
  return previous;
}
export async function preview(slug: string) {
  const article = await findArticleSlug(slug);
  if (!article) throw new Error("Article not found");
  return article.slug;
}
export const getAdmin = readArticle;
export const listAdmin = listAdminArticles;
