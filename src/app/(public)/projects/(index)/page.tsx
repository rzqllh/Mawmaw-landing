import { orderProjects } from "@/components/layout/project-copy";
import { LocalSection } from "@/components/layout/language";
import type { Metadata } from "next";
import { ProjectSpread } from "@/components/layout/project-spread";
import { getProjectsSection } from "@/features/projects";
import { CatalogUnavailable } from "@/components/feedback/catalog-unavailable";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageHero } from "@/components/layout/page-hero";
import {
  CatalogFilters,
  filterCatalog,
} from "@/components/layout/catalog-filters";

export const metadata: Metadata = {
  title: "Inspirasi ruang",
  description:
    "Tata letak, fungsi ruang, dan pilihan material dalam rancangan Mawmaw Interior.",
};

type Props = { searchParams: Promise<{ category?: string | string[] }> };

export default async function ProjectsPage({ searchParams }: Props) {
  const [result, params] = await Promise.all([
    getProjectsSection(),
    searchParams,
  ]);
  const projects = result.status === "ready" ? orderProjects(result.data) : [];
  const { categories, current, visible } = filterCatalog(
    projects,
    params.category,
  );
  return (
    <>
      <PageHero
        title="Inspirasi ruang"
        description={
          projects.length
            ? "Lihat bagaimana Aisyah menata ruang untuk bekerja, berkumpul, atau beristirahat."
            : undefined
        }
      >
        <CatalogFilters
          path="/projects"
          categories={categories}
          current={current}
        />
      </PageHero>
      <LocalSection
        className="section-container catalog-results"
        aria-label="Karya desain"
      >
        {result.status === "unavailable" ? (
          <CatalogUnavailable label="Portofolio" />
        ) : visible.length ? (
          <div className="work-index">
            {visible.map((project, index) => (
              <ProjectSpread
                key={project.id}
                project={project}
                preload={index === 0}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Belum ada rancangan yang dipublikasikan."
            description="Ingin menata ruang di rumah atau tempat usaha? Ceritakan aktivitas Anda dan bagian ruang yang ingin diubah."
            href="/#kontak"
            action="Diskusikan kebutuhan ruang"
          />
        )}
      </LocalSection>
    </>
  );
}
