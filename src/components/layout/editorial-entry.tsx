import { Copy, LocalImage as Image } from "@/components/layout/language";

import Link from "next/link";
import { ViewTransition } from "react";
import type { ImageAsset } from "@/data/public-content";
import { MediaCaption } from "@/components/layout/public-media";

type EntryProps = {
  kind: "article" | "project";
  slug: string;
  title: string;
  meta: string;
  image: ImageAsset;
  excerpt?: string;
  catalog?: boolean;
  size?: "lead" | "support" | "standard";
  preload?: boolean;
};

export function EditorialEntry({
  kind,
  slug,
  title,
  meta,
  image,
  excerpt,
  catalog,
  size = "standard",
  preload,
}: EntryProps) {
  const Heading = catalog ? "h2" : "h3";
  const headingId = kind + "-title-" + slug;
  const displayMeta = image.portfolioConcept
    ? meta.replace(/^Konsep desain · /, "")
    : meta;
  const sizes =
    size === "lead"
      ? "(min-width: 1376px) 740px, (min-width: 1024px) 54vw"
      : size === "support"
        ? "(min-width: 1376px) 230px, (min-width: 1024px) 17vw"
        : catalog
          ? "(min-width: 1376px) 740px, (min-width: 1024px) 52vw"
          : "(min-width: 1376px) 405px, (min-width: 1024px) 30vw";
  return (
    <article className={"editorial-entry entry-" + size}>
      <Link href={`/${kind}s/${slug}`} aria-labelledby={headingId}>
        <div>
          <ViewTransition
            name={kind + "-cover-" + slug}
            default="none"
            share="editorial-morph"
          >
            <div className="studio-image" data-cover={slug}>
              <Image
                src={image.src}
                alt={image.alt}
                fill
                preload={preload}
                sizes={sizes + ", (min-width: 768px) 44vw, 92vw"}
                placeholder={image.blurDataURL ? "blur" : "empty"}
                blurDataURL={image.blurDataURL}
                className="object-cover"
              />
            </div>
          </ViewTransition>
          {size !== "support" && <MediaCaption image={image} compact />}
        </div>
        <div>
          {displayMeta && (
            <p className="entry-meta">
              <Copy>{displayMeta}</Copy>
            </p>
          )}
          <div>
            <Heading id={headingId} className="studio-subtitle">
              <Copy>{title}</Copy>
            </Heading>
          </div>
          {size === "support" && <MediaCaption image={image} compact />}
          {excerpt && (
            <p className="entry-excerpt">
              <Copy>{excerpt}</Copy>
            </p>
          )}
        </div>
      </Link>
    </article>
  );
}
