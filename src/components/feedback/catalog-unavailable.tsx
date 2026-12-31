"use client";
import { Copy } from "@/components/layout/language";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

export function CatalogUnavailable({ label }: { label: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <div className="catalog-unavailable flex flex-wrap items-center justify-between gap-4 border-y border-current/30 py-5">
      <p role="status"><Copy>{pending ? "Memuat kembali…" : label + " sementara belum bisa dimuat."}</Copy></p>
      <button type="button" className="studio-inline" disabled={pending}
        onClick={() => startTransition(() => router.refresh())}><Copy>Coba lagi</Copy></button>
    </div>
  );
}
