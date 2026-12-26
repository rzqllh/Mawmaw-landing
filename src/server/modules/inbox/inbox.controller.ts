import { requireAuth } from "@/server/modules/auth";
import { entityIdSchema, inboxLimitSchema, inboxStatusSchema } from "@/shared/content";
import * as service from "./inbox.service";
import { revalidatePath } from "next/cache";
import type { ContactStatus } from "@/shared/db-types";

export async function getSubmissions(limit = 100) {
  await requireAuth();

  const safe = inboxLimitSchema.safeParse(limit);
  if (!safe.success) throw new Error("Invalid inbox limit");
  return service.list(safe.data);
}

export async function getSubmission(id: string) {
  await requireAuth();

  if (!entityIdSchema.safeParse(id).success) return null;
  return service.read(id);
}

export async function updateSubmissionStatus(id: string, status: ContactStatus) {
  await requireAuth();

  try {
    if (!entityIdSchema.safeParse(id).success || !inboxStatusSchema.safeParse(status).success) throw new Error("Invalid input");
    const updated = await service.updateStatus(id,status);

    revalidatePath("/admin/inbox");
    revalidatePath(`/admin/inbox/${id}`);

    return { success: true, data: updated };
  } catch {
    return { success: false, error: "Gagal memperbarui status pesan." };
  }
}

export async function deleteSubmission(id: string) {
  await requireAuth();

  try {
    if (!entityIdSchema.safeParse(id).success) throw new Error("Invalid input");
    await service.remove(id);

    revalidatePath("/admin/inbox");
    return { success: true };
  } catch {
    return { success: false, error: "Gagal menghapus pesan." };
  }
}
