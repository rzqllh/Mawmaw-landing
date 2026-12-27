import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { authorizeDraft, draftExitTarget } from "./draft.service";
import { getPreviewSecret } from "@/config/env";
import { currentAdmin } from "@/server/modules/auth";

export async function ownerDraftEnabled() {
  if (!(await draftMode()).isEnabled) return false;
  try { return Boolean(await currentAdmin()); }
  catch { return false; }
}

export async function enableDraft(request:Request) {
  if (!await currentAdmin()) return new Response("Unauthorized", { status: 401 });
  const { searchParams } = new URL(request.url);
  const destination = authorizeDraft({secret:searchParams.get("secret"),slug:searchParams.get("slug"),type:searchParams.get("type")},getPreviewSecret());
  if (destination === null) return new Response("Invalid token",{status:401});
  (await draftMode()).enable();
  redirect(destination);
}
export async function disableDraft(request:Request) {
  (await draftMode()).disable();
  const {searchParams} = new URL(request.url);
  redirect(draftExitTarget(searchParams.get("redirect")));
}
