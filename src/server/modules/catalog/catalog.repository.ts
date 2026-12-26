import { db } from "@/server/db";
import type { Project, Article } from "@/shared/db-types";

type ProjectFilter = { status?: Project["status"]; featured?: boolean; category?: string };
type ArticleFilter = { status?: Article["status"]; category?: string };
export const listProjectRows = (where?: ProjectFilter, take?:number) => {
  const query = db().orm.public.Project;
  const ordered = (where ? query.where(where) : query).orderBy(row => row.sortOrder.asc());
  return (take ? ordered.limit(take) : ordered).all();
};
export const readProjectRow = (slug: string) => db().orm.public.Project.where({ slug }).first();
export const listArticleRows = (where?: ArticleFilter, take?:number) => {
  const query = db().orm.public.Article;
  const ordered = (where ? query.where(where) : query).orderBy(row => row.publishedAt.desc());
  return (take ? ordered.limit(take) : ordered).all();
};
export const readArticleRow = (slug: string) => db().orm.public.Article.where({ slug }).first();
export const listServiceRows = () => db().orm.public.Service.orderBy(row => row.sortOrder.asc()).all();
export const readSettingsRow = () => db().orm.public.SiteSetting.where({ id: "global" }).first();
