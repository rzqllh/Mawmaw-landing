import Link from "next/link";
import { Copy } from "@/components/layout/language";

export default function MissingPublicItem() {
  return (
    <section className="section-container studio-band min-h-[55svh]">
      <p className="entry-meta mb-4">404</p>
      <h1 className="display-title">
        <Copy>Halaman tidak ditemukan</Copy>
      </h1>
      <p className="catalog-description my-6">
        <Copy>
          Tautan ini tidak tersedia. Lihat proyek lain atau kembali ke beranda.
        </Copy>
      </p>
      <div className="flex flex-wrap items-center gap-6">
        <Link href="/projects" className="studio-action">
          <Copy>Lihat proyek</Copy>
        </Link>
        <Link href="/products" className="studio-inline">
          <Copy>Furnitur</Copy>
        </Link>
        <Link href="/articles" className="studio-inline">
          <Copy>Artikel</Copy>
        </Link>
        <Link href="/" className="studio-inline">
          <Copy>Beranda</Copy>
        </Link>
      </div>
    </section>
  );
}
