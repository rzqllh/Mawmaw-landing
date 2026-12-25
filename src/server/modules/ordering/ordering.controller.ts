import { revalidatePath } from "next/cache";
import { requireAuth } from "@/server/modules/auth";
import { reorderSchema } from "@/shared/content";
import { reorder } from "./ordering.service";

export async function reorderItems(items: {id:string;sortOrder:number}[], model:"Project"|"Service") {
  await requireAuth();
  const parsed = reorderSchema.safeParse({items,model});
  if (!parsed.success) return {success:false,error:"Failed to reorder items."};
  try {
    const paths = await reorder(parsed.data.items,parsed.data.model);
    paths.forEach(path => revalidatePath(path));
    return {success:true};
  } catch (error) {
    console.error("Error reordering items:",error);
    return {success:false,error:"Failed to reorder items."};
  }
}
