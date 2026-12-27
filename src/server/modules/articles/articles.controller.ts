import { isUniqueConstraintError } from "@/server/common/database-errors";
import { requireAdmin } from "@/server/modules/auth";
import { entityIdSchema, entitySlugSchema, formDataSchema } from "@/shared/content";
import * as service from "./articles.service";
import { articleSchema } from "@/shared/content";
import { revalidatePath } from "next/cache";
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

function parseArticleContent(formData: FormData): string[] {
  const contentRaw = formData.get("content");
  if (typeof contentRaw === "string" && contentRaw.trim()) {
    try {
      const parsed = JSON.parse(contentRaw);
      if (Array.isArray(parsed) && parsed.length > 0 && parsed.every(item=>typeof item==="string")) {
        return parsed;
      }
      return [contentRaw];
    } catch {
      return [contentRaw];
    }
  }

  const plainText = formData.get("contentText");
  if (typeof plainText === "string" && plainText.trim()) {
    return [plainText.trim()];
  }

  return [];
}

export async function createArticle(formData: FormData) {
  await requireAdmin();
  if (!formDataSchema.safeParse(formData).success) return { success:false,error:"Data form tidak valid." };

  const publishedAtRaw = formData.get("publishedAt") as string;
  const content = parseArticleContent(formData);

  const parsed = articleSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    category: formData.get("category"),
    excerpt: formData.get("excerpt"),
    coverSrc: formData.get("coverSrc"),
    coverAlt: formData.get("coverAlt"),
    coverBlur: (formData.get("coverBlur") as string) || null,
    featured: formData.get("featured") === "on",
    status: formData.get("status") === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
    publishedAt: publishedAtRaw ? new Date(publishedAtRaw) : new Date(),
    content,
  });

  if (!parsed.success) {
    const errorMsg = parsed.error.issues.map((i) => i.message).join(", ");
    return { success: false, error: errorMsg };
  }

  try {
    await service.create(parsed.data);

    revalidatePath("/articles", "page");
    revalidatePath("/", "layout");

    return { success: true };
  } catch (error: unknown) {
    if (isUniqueConstraintError(error)) {
      return { success: false, error: "Slug artikel sudah digunakan. Gunakan slug yang berbeda." };
    }
    return { success: false, error: "Gagal menyimpan artikel. Silakan coba lagi." };
  }
}

export async function updateArticle(id: string, formData: FormData) {
  await requireAdmin();
  if (!entityIdSchema.safeParse(id).success || !formDataSchema.safeParse(formData).success) return { success:false,error:"Data form tidak valid." };

  const publishedAtRaw = formData.get("publishedAt") as string;
  const content = parseArticleContent(formData);

  const parsed = articleSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    category: formData.get("category"),
    excerpt: formData.get("excerpt"),
    coverSrc: formData.get("coverSrc"),
    coverAlt: formData.get("coverAlt"),
    coverBlur: (formData.get("coverBlur") as string) || null,
    featured: formData.get("featured") === "on",
    status: formData.get("status") === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
    publishedAt: publishedAtRaw ? new Date(publishedAtRaw) : new Date(),
    content,
  });

  if (!parsed.success) {
    const errorMsg = parsed.error.issues.map((i) => i.message).join(", ");
    return { success: false, error: errorMsg };
  }

  try {
    const existing = await service.update(id, parsed.data);

    revalidatePath("/articles", "page");
    revalidatePath("/", "layout");
    revalidatePath(`/articles/${parsed.data.slug}`, "page");

    if (existing && existing.slug !== parsed.data.slug) {
      revalidatePath(`/articles/${existing.slug}`, "page");
    }

    return { success: true };
  } catch (error: unknown) {
    if (isUniqueConstraintError(error)) {
      return { success: false, error: "Slug artikel sudah digunakan. Gunakan slug yang berbeda." };
    }
    return { success: false, error: "Gagal memperbarui artikel. Silakan coba lagi." };
  }
}

export async function deleteArticle(id: string) {
  await requireAdmin();
  if (!entityIdSchema.safeParse(id).success) return { success:false,error:"Data form tidak valid." };

  try {
    const existing = await service.remove(id);

    revalidatePath("/articles", "page");
    revalidatePath("/", "layout");

    if (existing) {
      revalidatePath(`/articles/${existing.slug}`, "page");
    }

    return { success: true };
  } catch {
    return { success: false, error: "Gagal menghapus artikel." };
  }
}

export async function previewArticle(slug: string) {
  await requireAdmin();

  if (!entitySlugSchema.safeParse(slug).success) throw new Error("Invalid slug");
  const previewSlug = await service.preview(slug);

  (await draftMode()).enable();
  redirect(`/articles/${previewSlug}`);
}

export async function listAdminArticles() {
  await requireAdmin();
  return service.listAdmin();
}

export async function getAdminArticle(id: string) {
  await requireAdmin();
  if (!entityIdSchema.safeParse(id).success) return null;
  return service.getAdmin(id);
}
