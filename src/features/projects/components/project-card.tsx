import { EditorialEntry } from "@/components/layout/editorial-entry";
import type { Project } from "@/data/public-content";

type ProjectCardProps = {
  project: Project;
  size?: "lead" | "support" | "standard";
  catalog?: boolean;
  preload?: boolean;
};

export function ProjectCard({ project, size, catalog, preload }: ProjectCardProps) {
  const meta = [
    project.coverImage.portfolioConcept ? "Konsep desain" : "",
    project.category, project.location, project.year,
  ].filter(Boolean).join(" · ");
  return (
    <EditorialEntry kind="project" slug={project.slug} title={project.title} meta={meta}
      image={project.coverImage} excerpt={size === "support" ? undefined : project.excerpt}
      catalog={catalog} size={size} preload={preload} />
  );
}
