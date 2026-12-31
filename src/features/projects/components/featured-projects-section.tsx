import Link from "next/link";
import { Copy, LocalImage } from "@/components/layout/language";
import { MediaCaption } from "@/components/layout/public-media";
import {
  orderProjects,
  presentProject,
} from "@/components/layout/project-copy";
import { editorialCopy } from "@/data/editorial-copy";
import type { SiteSetting } from "@/shared/db-types";
import { heroCopy, selectHeroProject } from "@/features/landing";
import { getProjectsSection } from "../api/projects-queries";
import { ProjectViewer } from "./project-viewer";

export async function FeaturedProjectsSection({
  settings,
  result,
}: {
  settings: SiteSetting;
  result?: Awaited<ReturnType<typeof getProjectsSection>>;
}) {
  const catalog = result ?? (await getProjectsSection());
  const projects =
    catalog.status === "ready" ? orderProjects(catalog.data) : [];
  const hero = heroCopy(settings).customImage
    ? undefined
    : selectHeroProject(catalog.status === "ready" ? catalog.data : []);
  const work = projects.find((p) => p.featured && p.id !== hero?.id)
    ?? projects.find((p) => p.id !== hero?.id)
    ?? projects[0];
  const secondary = projects
    .filter((project) => project.id !== work?.id && project.id !== hero?.id)
    .slice(0, 2);
  return (
    <section
      id="proyek"
      className="section-container showcase"
      aria-labelledby="portfolio-title"
    >
      <div className="studio-section-heading">
        <div>
          <h2 className="studio-title" id="portfolio-title" tabIndex={-1}>
            <Copy>
              {work?.coverImage.portfolioConcept
                ? "Rancangan pilihan Aisyah"
                : editorialCopy("projectsTitle", settings.projectsTitle)}
            </Copy>
          </h2>
          {editorialCopy("projectsDesc", settings.projectsDesc) && (
            <p className="lead">
              <Copy>{editorialCopy("projectsDesc", settings.projectsDesc)}</Copy>
            </p>
          )}
        </div>
        <Link href="/projects" className="studio-inline">
          <Copy>Semua proyek</Copy>
        </Link>
      </div>
      {work ? (
        <>
          <ProjectViewer work={presentProject(work)} />
          {secondary.length > 0 && (
            <div className="showcase-pair">
              {secondary.map((project) => {
                const { id, slug, title, category, coverImage } = presentProject(project);
                return (
                  <article key={id} className="showcase-card">
                    <Link href={"/projects/" + slug} aria-labelledby={"selected-" + slug}>
                      <div className="studio-image">
                        <LocalImage
                          src={coverImage.src}
                          alt={coverImage.alt}
                          fill
                          sizes="(min-width: 900px) 46vw, 94vw"
                          className="object-cover"
                        />
                      </div>
                      <div className="showcase-card-caption">
                        <div>
                          <p className="entry-meta"><Copy>{category}</Copy></p>
                          <h3 id={"selected-" + slug} className="studio-subtitle">
                            <Copy>{title}</Copy>
                          </h3>
                        </div>
                        <span aria-hidden="true">↗</span>
                      </div>
                    </Link>
                    <MediaCaption image={coverImage} compact />
                  </article>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <p>
          <Copy>
            {catalog.status === "ready"
              ? "Belum ada rancangan yang dipublikasikan."
              : "Portofolio sementara tidak dapat dimuat."}
          </Copy>
        </p>
      )}
    </section>
  );
}