import { editorialCopy } from "@/data/editorial-copy";
import type { SiteSetting } from "@/shared/db-types";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { getProjectsSection } from "../api/projects-queries";
import { ProjectCard } from "./project-card";

export async function FeaturedProjectsSection({ settings }: { settings: SiteSetting }) {
  const result = await getProjectsSection();
  if (result.status !== "ready" || !result.data.length) return null;
  const projects = [...result.data.filter(p => p.featured), ...result.data.filter(p => !p.featured)].slice(0, 3);
  const conceptsOnly = projects.every(project => project.coverImage.portfolioConcept);
  return (
    <section id="proyek" className="studio-band studio-ruled" aria-labelledby="portfolio-title">
      <div className="section-container">
        <div className="studio-section-heading">
          <h2 id="portfolio-title" className="studio-title" tabIndex={-1}>
            {conceptsOnly ? "Konsep desain" : editorialCopy("projectsTitle", settings.projectsTitle)}
          </h2>
          <Link className="studio-inline" href="/projects">Semua portofolio <ArrowRight aria-hidden size={18} /></Link>
        </div>
        {!conceptsOnly && editorialCopy("projectsDesc", settings.projectsDesc) && <p className="mb-8 max-w-[65ch] leading-relaxed text-text-secondary">{editorialCopy("projectsDesc", settings.projectsDesc)}</p>}
        <div className={projects.length === 3 ? "portfolio-selection" : "entry-grid"}>
          {projects.map((project, i) => (
            <ProjectCard key={project.id} project={project}
              size={projects.length === 3 ? (i === 0 ? "lead" : "support") : "standard"} />
          ))}
        </div>
      </div>
    </section>
  );
}
