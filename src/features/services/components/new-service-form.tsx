"use client";

import { createService } from "../api/services-actions";
import { ServicePrimaryContent, ServiceSidebarContent } from "./service-form";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { AdminEditorShell } from "@/components/admin/shell/admin-editor-shell";

const initialState = {
  success: false,
  error: "",
};

export default function NewServicePage() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    async (prevState: typeof initialState, formData: FormData) => {
      try {
        const result = await createService(formData);
        if (result && !result.success) return {success:false,error:result.error || "Gagal membuat layanan"};
        router.push("/admin/services");
        return { success: true, error: "" };
      } catch (err: unknown) {
        return { success: false, error: err instanceof Error ? err.message : "Gagal membuat layanan" };
      }
    },
    initialState
  );

  return (
    <form action={formAction}>
      <AdminEditorShell
        title="Layanan Baru"
        backUrl="/admin/services"
        backLabel="Kembali ke Layanan"
        isPending={isPending}
        error={state?.error}
        submitLabel="Simpan Layanan"
        primaryContent={<ServicePrimaryContent />}
        sidebarContent={<ServiceSidebarContent />}
      />
    </form>
  );
}
