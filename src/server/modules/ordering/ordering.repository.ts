import { db, requireRow } from "@/server/db";
export async function saveOrder(items: { id: string; sortOrder: number }[], model: "Project" | "Service") {
  await db().transaction(async tx => {
    for (const item of items) {
      if (model === "Project") await requireRow(tx.orm.public.Project.where({ id: item.id }).updateFirst({ sortOrder: item.sortOrder }));
      else await requireRow(tx.orm.public.Service.where({ id: item.id }).updateFirst({ sortOrder: item.sortOrder }));
    }
  });
}
