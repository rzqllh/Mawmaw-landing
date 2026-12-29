import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/server/modules/auth";
import { reorderSchema } from "@/shared/content";
import { reorder } from "./ordering.service";
import { logServerError } from "@/server/common/server-log";

export async function reorderItems(items: {id:string;sortOrder:number}[], model:"Project"|"Service") {
  await requireAdmin();
  const parsed = reorderSchema.safeParse({items,model});
  if (!parsed.success) return {success:false,error:"Urutan belum tersimpan. Coba lagi."};
  try {
    const paths = await reorder(parsed.data.items,parsed.data.model);
    updateTag(parsed.data.model === "Project" ? "projects" : "services");
    paths.forEach(path => revalidatePath(path));
    return {success:true};
  } catch (error) {
    logServerError("ordering.save_failed",error);
    return {success:false,error:"Urutan belum tersimpan. Coba lagi."};
  }
}
