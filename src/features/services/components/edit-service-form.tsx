"use client";

import { useActionState } from "react";
import type { Service } from "@/shared/db-types";
import { updateService } from "../api/services-actions";
import { useRouter } from "next/navigation";
import { ServicePrimaryContent, ServiceSidebarContent } from "./service-form";
import { AdminEditorShell } from "@/components/admin/shell/admin-editor-shell";

const initialState = {
  success: false,
  error: "",
};

export default function EditServiceForm({ service }: { service: Service }) {
  const router = useRouter();
  
  const updateWithId = updateService.bind(null, service.id);
  
  const [state, formAction, isPending] = useActionState(
    async (prevState: typeof initialState, formData: FormData) => {
      try {
        const result = await updateWithId(formData);
        if (result && !result.success) return {success:false,error:result.error || "Gagal menyimpan layanan"};
        router.push("/admin/services");
        return { success: true, error: "" };
      } catch (err: unknown) {
        return { success: false, error: err instanceof Error ? err.message : "Gagal menyimpan layanan" };
      }
    },
    initialState
  );

  return (
    <form action={formAction}>
      <AdminEditorShell
        title="Edit Layanan"
        backUrl="/admin/services"
        backLabel="Kembali ke Layanan"
        isPending={isPending}
        error={state?.error}
        submitLabel="Simpan Perubahan"
        primaryContent={<ServicePrimaryContent service={service} />}
        sidebarContent={<ServiceSidebarContent service={service} />}
      />
    </form>
  );
}
