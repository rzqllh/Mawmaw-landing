"use server";

import * as controller from "@/server/modules/settings";

export async function updateSiteSettings(formData: FormData) {
  return controller.updateSiteSettings(formData);
}
