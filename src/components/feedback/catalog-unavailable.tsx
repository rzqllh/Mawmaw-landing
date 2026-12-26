"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function CatalogUnavailable({ label }: { label: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-y border-forest-900/15 py-5">
      <p className="text-sm leading-relaxed text-text-secondary" role="status">{pending ? "Memuat kembali…" : `${label} sementara belum bisa dimuat.`}</p>
      <Button variant="secondary" disabled={pending} onClick={() => startTransition(() => router.refresh())}>Coba lagi</Button>
    </div>
  );
}
