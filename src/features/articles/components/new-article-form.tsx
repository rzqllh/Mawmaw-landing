"use client";

import {normalizePublishedAt} from "../published-at";

import { createArticle } from "../api/articles-actions";
import { ArticlePrimaryContent, ArticleSidebarContent } from "./article-form";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { AdminEditorShell } from "@/components/admin/shell/admin-editor-shell";

type ActionState = {
  success: boolean;
  error: string;
};

const initialState: ActionState = {
  success: false,
  error: "",
};

export default function NewArticlePage() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    async (prevState: ActionState, formData: FormData) => {
      try {
        normalizePublishedAt(formData);
        const result = await createArticle(formData);
        if (result && !result.success) return {success:false,error:result.error || "Gagal membuat artikel"};
        router.push("/admin/articles");
        return { success: true, error: "" };
      } catch (err: unknown) {
        return {
          success: false,
          error: err instanceof Error ? err.message : "Gagal membuat artikel"
        };
      }
    },
    initialState
  );

  return (
    <form action={formAction}>
      <AdminEditorShell
        title="Artikel Baru"
        backUrl="/admin/articles"
        backLabel="Kembali ke Artikel"
        isPending={isPending}
        error={state?.error}
        submitLabel="Simpan Artikel"
        primaryContent={<ArticlePrimaryContent />}
        sidebarContent={<ArticleSidebarContent />}
      />
    </form>
  );
}
