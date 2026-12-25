import { db } from "@/server/db";
import type { Prisma } from "@prisma/client";

export const listProjectRows = (where?: Prisma.ProjectWhereInput) => db.project.findMany({where,orderBy:{sortOrder:"asc"}});
export const readProjectRow = (slug:string) => db.project.findUnique({where:{slug}});
export const listArticleRows = (where?: Prisma.ArticleWhereInput) => db.article.findMany({where,orderBy:{publishedAt:"desc"}});
export const readArticleRow = (slug:string) => db.article.findUnique({where:{slug}});
export const listServiceRows = () => db.service.findMany({orderBy:{sortOrder:"asc"}});
export const readSettingsRow = () => db.siteSetting.findUnique({where:{id:"global"}});
