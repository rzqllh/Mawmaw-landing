import { Copy } from "@/components/layout/language";
import { PageHero } from "@/components/layout/page-hero";

export default function Loading() {
  return (
    <>
      <PageHero title="Artikel interior" />
      <div className="section-container catalog-results" role="status"><Copy>Memuat artikel…</Copy></div>
    </>
  );
}
