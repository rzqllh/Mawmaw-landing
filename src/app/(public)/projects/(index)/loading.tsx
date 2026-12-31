import { Copy } from "@/components/layout/language";
import { PageHero } from "@/components/layout/page-hero";

export default function Loading() {
  return (
    <>
      <PageHero title="Inspirasi ruang" />
      <div className="section-container catalog-results" role="status">
        <Copy>Memuat portofolio…</Copy>
      </div>
    </>
  );
}
