import { db, requireRow } from "@/server/db";
import type { ArticleInput } from "@/shared/content";

export const insertArticle = (data: ArticleInput) => db().orm.public.Article.create(data);
export const replaceArticle = (id: string, data: ArticleInput) => requireRow(db().orm.public.Article.where({ id }).updateFirst(data));
export const removeArticle = (id: string) => requireRow(db().orm.public.Article.where({ id }).deleteFirst());
export const readArticle = (id: string) => db().orm.public.Article.where({ id }).first();
export const findArticleSlug = (slug: string) => db().orm.public.Article.where({ slug }).select("slug").first();
export const listAdminArticles = () => db().orm.public.Article.orderBy(row => row.publishedAt.desc())
  .select("id", "title", "category", "featured", "publishedAt", "slug", "excerpt", "coverSrc", "status").all();
