"use client";
import { DeleteConfirm } from "@/components/admin/ui/delete-confirm";
import { deleteService } from "../api/services-actions";

export function ServiceActions({id,title="layanan ini"}: {id:string;title?:string}) {
  return <DeleteConfirm itemTitle={title} action={deleteService.bind(null,id)} onSuccessMessage="Layanan berhasil dihapus" />;
}
