import type { Metadata } from "next";
import { ProjectCard, getProjectsSection } from "@/features/projects";
import { CatalogUnavailable } from "@/components/feedback/catalog-unavailable";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageHero } from "@/components/layout/page-hero";
import { CatalogFilters, filterCatalog } from "@/components/layout/catalog-filters";

export const metadata: Metadata = {
  title: "Portofolio desain",
  description: "Tata letak, fungsi ruang, dan pilihan material dalam rancangan Mawmaw Interior.",
};

type Props = { searchParams: Promise<{ category?: string | string[] }> };

export default async function ProjectsPage({ searchParams }: Props) {
  const [result, params] = await Promise.all([getProjectsSection(), searchParams]);
  const projects = result.status === "ready" ? result.data : [];
  const { categories, current, visible } = filterCatalog(projects, params.category);
  return (
    <>
      <PageHero title="Portofolio desain" description={projects.length
        ? "Lihat pembagian ruang, penataan furnitur, dan pilihan material dalam tiap rancangan."
        : undefined}>
        <CatalogFilters path="/projects" categories={categories} current={current} />
      </PageHero>
      <section className="section-container catalog-results" aria-label="Daftar portofolio">
        {result.status === "unavailable" ? <CatalogUnavailable label="Portofolio" /> : visible.length ? (
          <div className="entry-grid">
            {visible.map((project, index) => (
              <ProjectCard key={project.id} project={project} catalog preload={index === 0} />
            ))}
          </div>
        ) : (
          <EmptyState title="Belum ada rancangan yang dipublikasikan."
            description="Ingin menata ruang di rumah atau tempat usaha? Ceritakan aktivitas Anda dan bagian ruang yang ingin diubah."
            href="/#kontak" action="Diskusikan kebutuhan ruang" />
        )}
      </section>
    </>
  );
}
