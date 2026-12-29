import { saveOrder } from "./ordering.repository";

export async function reorder(items: {id:string;sortOrder:number}[], model:"Project"|"Service") {
  await saveOrder(items,model);
  return model === "Project" ? ["/projects","/admin/projects","/"] : ["/admin/services","/"];
}
