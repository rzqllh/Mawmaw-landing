import { PageHero } from "@/components/layout/page-hero";

export default function Loading() {
  return (
    <>
      <PageHero title="Portofolio desain" />
      <div className="section-container catalog-results" role="status">Memuat portofolio…</div>
    </>
  );
}
