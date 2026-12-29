import { isUniqueConstraintError } from "@/server/common/database-errors";
import { requireAdmin } from "@/server/modules/auth";
import { entityIdSchema, formDataSchema } from "@/shared/content";
import * as service from "./services.service";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { serviceSchema } from "@/shared/content";

export async function getServices() {
  await requireAdmin();
  
  return service.listAdmin();
}

export async function getService(id: string) {
  await requireAdmin();
  
  if (!entityIdSchema.safeParse(id).success) return null;
  return service.getAdmin(id);
}

export async function createService(formData: FormData) {
  await requireAdmin();
  if (!formDataSchema.safeParse(formData).success) return { success:false,error:"Data form tidak valid." };

  const parsed = serviceSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    icon: formData.get("icon"),
    imageSrc: (formData.get("imageSrc") as string) || null,
    imageAlt: (formData.get("imageAlt") as string) || null,
    sortOrder: parseInt(formData.get("sortOrder") as string) || 0,
  });

  if (!parsed.success) {
    const errorMsg = parsed.error.issues.map((i) => i.message).join(", ");
    return { success: false, error: errorMsg };
  }

  try {
    await service.create(parsed.data);
  } catch (error: unknown) {
    if (isUniqueConstraintError(error)) {
      return { success: false, error: "Slug layanan sudah digunakan. Gunakan slug yang berbeda." };
    }
    return { success: false, error: "Gagal menyimpan layanan. Silakan coba lagi." };
  }
  
  revalidatePath("/admin/services");
  revalidatePath("/");
  redirect("/admin/services");
}

export async function updateService(id: string, formData: FormData) {
  await requireAdmin();
  if (!entityIdSchema.safeParse(id).success || !formDataSchema.safeParse(formData).success) return { success:false,error:"Data form tidak valid." };

  const parsed = serviceSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    icon: formData.get("icon"),
    imageSrc: (formData.get("imageSrc") as string) || null,
    imageAlt: (formData.get("imageAlt") as string) || null,
    sortOrder: parseInt(formData.get("sortOrder") as string) || 0,
  });

  if (!parsed.success) {
    const errorMsg = parsed.error.issues.map((i) => i.message).join(", ");
    return { success: false, error: errorMsg };
  }

  try {
    await service.update(id, parsed.data);
  } catch (error: unknown) {
    if (isUniqueConstraintError(error)) {
      return { success: false, error: "Slug layanan sudah digunakan. Gunakan slug yang berbeda." };
    }
    return { success: false, error: "Gagal memperbarui layanan. Silakan coba lagi." };
  }
  
  revalidatePath("/admin/services");
  revalidatePath("/");
  redirect("/admin/services");
}

export async function deleteService(id: string) {
  await requireAdmin();
  if (!entityIdSchema.safeParse(id).success) return { success:false,error:"Data form tidak valid." };

  try {
    await service.remove(id);
    
    revalidatePath("/admin/services");
    revalidatePath("/");
    return { success: true };
  } catch {
    return { success: false, error: "Gagal menghapus layanan." };
  }
}
