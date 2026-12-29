"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ErrorBoundary({reset}: {reset:()=>void}) {
  return (
    <main className="section-container grid min-h-[60dvh] place-items-center py-16 text-forest-900">
      <div className="w-full max-w-xl space-y-4 rounded-xl border border-forest-900/15 bg-surface p-6 sm:p-8">
        <h1 className="font-serif text-3xl">Halaman belum dapat dimuat</h1>
        <p className="text-sm leading-relaxed text-text-secondary">Coba lagi untuk memuat konten. Jika masalah berlanjut, kembali ke beranda.</p>
        <div className="flex flex-wrap gap-3"><Button onClick={reset}>Coba lagi</Button><Button variant="outline" asChild><Link href="/">Ke beranda</Link></Button></div>
      </div>
    </main>
  );
}
