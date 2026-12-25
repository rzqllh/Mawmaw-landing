import { db } from "@/server/db";
import type { Prisma } from "@prisma/client";
import type { ProjectInput,ProjectUpdateInput } from "@/shared/content";

function toStorage(data: ProjectInput) {
  return {...data, gallery: data.gallery as Prisma.InputJsonArray};
}
export const insertProject = (data: ProjectInput) => db.project.create({data: toStorage(data)});
export const replaceProject = (id: string, data: ProjectUpdateInput) => db.project.update({where:{id},data:{...data,gallery:data.gallery as Prisma.InputJsonArray}});
export const removeProject = (id: string) => db.project.delete({where:{id}});
export const readProject = (id: string) => db.project.findUnique({where:{id}});
export const findProjectSlug = (slug: string) => db.project.findUnique({where:{slug},select:{slug:true}});
export const listAdminProjects = () => db.project.findMany({
  orderBy: {sortOrder:"asc"},
  select: {id:true,title:true,category:true,featured:true,slug:true,excerpt:true,coverSrc:true,year:true,status:true,createdAt:true},
});
