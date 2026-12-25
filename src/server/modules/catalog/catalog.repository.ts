import { db } from "@/server/db";
import type { Project, Article } from "@/shared/db-types";

type ProjectFilter = { status?: Project["status"]; featured?: boolean };
type ArticleFilter = { status?: Article["status"] };
export const listProjectRows = (where?: ProjectFilter) => {
  const query = db().orm.public.Project;
  return (where ? query.where(where) : query).orderBy(row => row.sortOrder.asc()).all();
};
export const readProjectRow = (slug: string) => db().orm.public.Project.where({ slug }).first();
export const listArticleRows = (where?: ArticleFilter) => {
  const query = db().orm.public.Article;
  return (where ? query.where(where) : query).orderBy(row => row.publishedAt.desc()).all();
};
export const readArticleRow = (slug: string) => db().orm.public.Article.where({ slug }).first();
export const listServiceRows = () => db().orm.public.Service.orderBy(row => row.sortOrder.asc()).all();
export const readSettingsRow = () => db().orm.public.SiteSetting.where({ id: "global" }).first();
