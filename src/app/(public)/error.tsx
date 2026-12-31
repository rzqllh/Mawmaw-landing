"use client";
import { Copy } from "@/components/layout/language";

export default function PublicError({
  reset,
}: {
  reset: () => void;
}) {
  return (
    <section className="section-container flex min-h-[55dvh] items-center py-16">
      <div className="max-w-xl border-y border-forest-900/15 py-12">
        <p className="section-eyebrow"><Copy>Terjadi kendala</Copy></p>
        <h1 className="display-title">
          <Copy>Halaman belum dapat dimuat.</Copy>
        </h1>
        <p className="mt-5 leading-7 text-text-secondary">
          <Copy>Data situs tidak berhasil diambil. Coba muat ulang, atau hubungi kami jika kendala berlanjut.</Copy>
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-8 min-h-11 rounded-md bg-forest-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-700 focus-visible:ring-offset-2"
        >
          <Copy>Coba lagi</Copy>
        </button>
      </div>
    </section>
  );
}
