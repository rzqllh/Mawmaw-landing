"use server";

import * as controller from "@/server/modules/services";

export async function createService(formData: FormData) {
  return controller.createService(formData);
}
export async function updateService(id: string, formData: FormData) {
  return controller.updateService(id, formData);
}
export async function deleteService(id: string) {
  return controller.deleteService(id);
}
export async function getServices() {
  return controller.getServices();
}
export async function getService(id: string) {
  return controller.getService(id);
}
