import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { authorizeDraft, draftExitTarget } from "./draft.service";
import { getPreviewSecret } from "@/config/env";

export async function enableDraft(request:Request) {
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
