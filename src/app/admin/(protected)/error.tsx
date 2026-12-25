"use client";

import { Button } from "@/components/ui/button";

export default function AdminError({reset}: {reset:()=>void}) {
  return <section className="mx-auto max-w-xl space-y-4 rounded-xl border border-forest-900/15 bg-surface p-6">
    <h1 className="font-serif text-3xl text-forest-900">Konten admin belum dapat dimuat</h1>
    <p className="text-sm leading-relaxed text-text-secondary">Data belum bisa diambil. Silakan coba kembali.</p>
    <Button onClick={reset}>Coba lagi</Button>
  </section>;
}
