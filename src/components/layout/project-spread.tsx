import { Copy, LocalImage as Image } from "@/components/layout/language";
import Link from "next/link";

import type { Project } from "@/data/public-content";
import { presentProject } from "./project-copy";
import { MediaCaption } from "./public-media";

export function ProjectSpread({
  project,
  preload,
}: {
  project: Project;
  preload?: boolean;
}) {
  const { title, slug, category, location, coverImage, excerpt } =
    presentProject(project);

  return (
    <article className="project-spread">
      <Link href={"/projects/" + slug} aria-labelledby={"work-" + slug}>
        <div
          className="studio-image"
          data-cover={slug}
          style={{
            maxWidth: coverImage.width,
            aspectRatio: coverImage.width + "/" + coverImage.height,
          }}
        >
          <Image
            src={coverImage.src}
            alt={coverImage.alt}
            fill
            preload={preload}
            sizes={
              preload
                ? "(min-width:900px) 62vw, 94vw"
                : "(min-width:768px) 46vw, 94vw"
            }
            className="object-cover"
          />
        </div>
        <div className="work-caption">
          <div className="work-line">
            <span>
              <Copy>{[category, location].filter(Boolean).join(" · ")}</Copy>
            </span>
            <MediaCaption image={coverImage} compact />
          </div>
          <h2 id={"work-" + slug}>
            <Copy>{title}</Copy>
          </h2>
          <p>
            <Copy>{excerpt}</Copy>
          </p>
        </div>
      </Link>
    </article>
  );
}
