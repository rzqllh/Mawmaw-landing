"use server";

import * as controller from "@/server/modules/auth";

export async function login(formData: FormData) {
  return controller.login(formData);
}
export async function logout() {
  return controller.logout();
}
