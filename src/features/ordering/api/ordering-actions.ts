"use server";

import * as controller from "@/server/modules/ordering";

export async function reorderItems(items: {id: string; sortOrder: number}[], model: "Project" | "Service") {
  return controller.reorderItems(items, model);
}
