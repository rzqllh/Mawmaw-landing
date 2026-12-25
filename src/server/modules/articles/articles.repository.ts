import { db } from "@/server/db";
import type { ArticleInput } from "@/shared/content";

export const insertArticle = (data: ArticleInput) => db.article.create({data});
export const replaceArticle = (id: string, data: ArticleInput) => db.article.update({where:{id},data});
export const removeArticle = (id: string) => db.article.delete({where:{id}});
export const readArticle = (id: string) => db.article.findUnique({where:{id}});
export const findArticleSlug = (slug: string) => db.article.findUnique({where:{slug},select:{slug:true}});
export const listAdminArticles = () => db.article.findMany({
  orderBy: { publishedAt: "desc" },
  select: {id:true,title:true,category:true,featured:true,publishedAt:true,slug:true,excerpt:true,coverSrc:true,status:true},
});
