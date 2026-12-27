import { isUniqueConstraintError } from "@/server/common/database-errors";
import { requireAdmin } from "@/server/modules/auth";
import { entityIdSchema, entitySlugSchema, formDataSchema } from "@/shared/content";
import * as service from "./projects.service";
import { projectSchema, projectUpdateSchema } from "../../../shared/content/admin.schema";
import {parseProjectForm} from "./project-input";
import { revalidatePath } from "next/cache";
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

export async function createProject(formData: FormData) {
  await requireAdmin();
  if (!formDataSchema.safeParse(formData).success) return { success:false,error:"Data form tidak valid." };

  let parsed:ReturnType<typeof projectSchema.safeParse>;
  try { parsed=parseProjectForm(formData,false); } catch { return {success:false,error:"Format galeri tidak valid."}; }

  if (!parsed.success) {
    const errorMsg = parsed.error.issues.map((i) => i.message).join(", ");
    return { success: false, error: errorMsg };
  }

  try {
    await service.create(parsed.data);

    revalidatePath("/", "layout");
    revalidatePath("/projects", "page");

    return { success: true };
  } catch (error: unknown) {
    if (isUniqueConstraintError(error)) {
      return { success: false, error: "Slug proyek sudah digunakan. Gunakan slug yang berbeda." };
    }
    return { success: false, error: "Gagal menyimpan proyek. Silakan coba lagi." };
  }
}

export async function updateProject(id: string, formData: FormData) {
  await requireAdmin();
  if (!entityIdSchema.safeParse(id).success || !formDataSchema.safeParse(formData).success) return { success:false,error:"Data form tidak valid." };

  let parsed:ReturnType<typeof projectUpdateSchema.safeParse>;
  try { parsed=parseProjectForm(formData,true); } catch { return {success:false,error:"Format galeri tidak valid."}; }

  if (!parsed.success) {
    const errorMsg = parsed.error.issues.map((i) => i.message).join(", ");
    return { success: false, error: errorMsg };
  }

  try {
    await service.update(id, parsed.data);

    revalidatePath("/", "layout");
    revalidatePath("/projects", "page");
    revalidatePath(`/projects/${parsed.data.slug}`, "page");

    return { success: true };
  } catch (error: unknown) {
    if (isUniqueConstraintError(error)) {
      return { success: false, error: "Slug proyek sudah digunakan. Gunakan slug yang berbeda." };
    }
    return { success: false, error: "Gagal memperbarui proyek. Silakan coba lagi." };
  }
}

export async function deleteProject(id: string) {
  await requireAdmin();
  if (!entityIdSchema.safeParse(id).success) return { success:false,error:"Data form tidak valid." };

  try {
    await service.remove(id);

    revalidatePath("/", "layout");
    revalidatePath("/projects", "page");

    return { success: true };
  } catch {
    return { success: false, error: "Gagal menghapus proyek." };
  }
}

export async function previewProject(slug: string) {
  await requireAdmin();

  if (!entitySlugSchema.safeParse(slug).success) throw new Error("Invalid slug");
  const previewSlug = await service.preview(slug);

  (await draftMode()).enable();
  redirect(`/projects/${previewSlug}`);
}

export async function listAdminProjects() {
  await requireAdmin();
  return service.listAdmin();
}

export async function getAdminProject(id: string) {
  await requireAdmin();
  if (!entityIdSchema.safeParse(id).success) return null;
  return service.getAdmin(id);
}
