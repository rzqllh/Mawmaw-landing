import { requireAuth } from "@/server/modules/auth";
import { entityIdSchema, entitySlugSchema, formDataSchema } from "@/shared/content";
import * as service from "./projects.service";
import { projectSchema } from "@/shared/content";
import { revalidatePath } from "next/cache";
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

function parseGallery(formData: FormData) {
  const galleryRaw = formData.get("gallery") as string;
  if (galleryRaw) {
    try {
      const parsed = JSON.parse(galleryRaw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

export async function createProject(formData: FormData) {
  await requireAuth();
  if (!formDataSchema.safeParse(formData).success) return { success:false,error:"Data form tidak valid." };

  const gallery = parseGallery(formData);

  const parsed = projectSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    category: formData.get("category"),
    location: formData.get("location"),
    year: formData.get("year"),
    excerpt: formData.get("excerpt"),
    description: formData.get("description"),
    coverSrc: formData.get("coverSrc"),
    coverAlt: formData.get("coverAlt"),
    coverBlur: (formData.get("coverBlur") as string) || null,
    featured: formData.get("featured") === "on",
    status: formData.get("status") === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
    gallery,
    scope: [],
  });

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
    const code = (error as { code?: string })?.code;
    if (code === "P2002") {
      return { success: false, error: "Slug proyek sudah digunakan. Gunakan slug yang berbeda." };
    }
    return { success: false, error: "Gagal menyimpan proyek. Silakan coba lagi." };
  }
}

export async function updateProject(id: string, formData: FormData) {
  await requireAuth();
  if (!entityIdSchema.safeParse(id).success || !formDataSchema.safeParse(formData).success) return { success:false,error:"Data form tidak valid." };

  const gallery = parseGallery(formData);

  const parsed = projectSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    category: formData.get("category"),
    location: formData.get("location"),
    year: formData.get("year"),
    excerpt: formData.get("excerpt"),
    description: formData.get("description"),
    coverSrc: formData.get("coverSrc"),
    coverAlt: formData.get("coverAlt"),
    coverBlur: (formData.get("coverBlur") as string) || null,
    featured: formData.get("featured") === "on",
    status: formData.get("status") === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
    gallery,
    scope: [],
  });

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
    const code = (error as { code?: string })?.code;
    if (code === "P2002") {
      return { success: false, error: "Slug proyek sudah digunakan. Gunakan slug yang berbeda." };
    }
    return { success: false, error: "Gagal memperbarui proyek. Silakan coba lagi." };
  }
}

export async function deleteProject(id: string) {
  await requireAuth();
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
  await requireAuth();

  if (!entitySlugSchema.safeParse(slug).success) throw new Error("Invalid slug");
  const previewSlug = await service.preview(slug);

  (await draftMode()).enable();
  redirect(`/projects/${previewSlug}`);
}

export async function listAdminProjects() {
  await requireAuth();
  return service.listAdmin();
}

export async function getAdminProject(id: string) {
  await requireAuth();
  if (!entityIdSchema.safeParse(id).success) return null;
  return service.getAdmin(id);
}
