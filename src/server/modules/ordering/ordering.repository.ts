import { db } from "@/server/db";
export async function saveOrder(items: {id:string;sortOrder:number}[], model:"Project"|"Service") {
  const updates = items.map(item => model === "Project"
    ? db.project.update({where:{id:item.id},data:{sortOrder:item.sortOrder}})
    : db.service.update({where:{id:item.id},data:{sortOrder:item.sortOrder}}));
  await db.$transaction(updates);
}
