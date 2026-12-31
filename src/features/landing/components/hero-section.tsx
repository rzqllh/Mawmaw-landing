import { Copy } from "@/components/layout/language";
import { MediaCaption } from "@/components/layout/public-media";
import { presentProject } from "@/components/layout/project-copy";
import Link from "next/link";
import type { SiteSetting } from "@/shared/db-types";
import type { Project } from "@/data/public-content";
import { heroCopy, proposition, selectHeroProject } from "../hero-copy";
import { ProjectStage } from "./project-stage";

export function HeroSection({
  settings,
  projects,
}: {
  settings: SiteSetting;
  projects: Project[];
}) {
  const { image, title, description, customImage } = heroCopy(settings);
  const project = customImage ? undefined : selectHeroProject(projects);
  const visual = customImage ? image : project?.coverImage;
  return (
    <section id="home-hero" aria-labelledby="studio-title">
      <ProjectStage
        custom={visual}
        caption={
          project ? (
            <span className="stage-work-caption">
              <Link href={"/projects/" + project.slug} className="studio-inline">
                <Copy>{presentProject(project).title}</Copy>
              </Link>
              <MediaCaption image={project.coverImage} />
            </span>
          ) : customImage ? (
            <MediaCaption image={{ ...image, alt: image.alt ?? "" }} />
          ) : undefined
        }
      >
        <div className="hero-message">
          <h1 id="studio-title">
            <Copy>
              {title === proposition
                ? "Interior dan furnitur sesuai ruang Anda."
                : title}
            </Copy>
          </h1>
          <p>
            <Copy>
              {description.startsWith("Kami merancang tata letak,")
                ? "Mulai dari tata letak satu rumah atau satu lemari yang pas di sudut kamar."
                : description}
            </Copy>
          </p>
          <div className="hero-actions">
            <Link
              className="studio-action"
              href={projects.length ? "/projects" : "/#layanan"}
            >
              <Copy>{projects.length ? "Lihat proyek" : "Lihat layanan"}</Copy>
            </Link>
          </div>
        </div>
      </ProjectStage>
    </section>
  );
}