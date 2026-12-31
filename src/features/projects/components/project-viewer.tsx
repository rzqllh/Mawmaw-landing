import Link from "next/link";
import { Copy, LocalImage } from "@/components/layout/language";
import type { Project } from "@/data/public-content";
import { MediaCaption } from "@/components/layout/public-media";

export function ProjectViewer({ work }: { work: Project }) {
  const { coverImage, gallery, slug, title, excerpt } = work;
  const detail = gallery[0];
  return (
    <article className="viewer">
      <figure>
        <Link
          href={"/projects/" + slug}
          className="studio-image"
          aria-labelledby="featured-title"
        >
          <LocalImage
            src={coverImage.src}
            alt={coverImage.alt}
            width={coverImage.width}
            height={coverImage.height}
            sizes="(min-width: 900px) 60vw, 94vw"
          />
        </Link>
        <figcaption>
          <MediaCaption image={coverImage} />
        </figcaption>
      </figure>
      <div className="viewer-story">
        {detail && (
          <figure>
            <LocalImage
              src={detail.src}
              alt={detail.alt}
              width={detail.width}
              height={detail.height}
              sizes="(min-width:900px) 25vw, 38vw"
            />
            {!detail.portfolioConcept && (
              <figcaption>
                <MediaCaption image={detail} />
              </figcaption>
            )}
          </figure>
        )}
        <div>
          <h3 className="studio-subtitle" id="featured-title">
            <Copy>{title}</Copy>
          </h3>
          <p>
            <Copy>{excerpt}</Copy>
          </p>
          <Link href={"/projects/" + slug} className="studio-inline">
            <Copy>Lihat rancangan</Copy>
          </Link>
        </div>
      </div>
    </article>
  );
}
