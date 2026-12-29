import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import type { ImageAsset } from "@/data/public-content";
import { PhotoCredit } from "@/components/ui/photo-credit";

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
  kind, slug, title, meta, image, excerpt, catalog, size = "standard", preload,
}: EntryProps) {
  const Heading = catalog ? "h2" : "h3";
  const headingId = kind + "-title-" + slug;
  const sizes = size === "lead" ? "(min-width: 1376px) 740px, (min-width: 1024px) 54vw"
    : size === "support" ? "(min-width: 1376px) 230px, (min-width: 1024px) 17vw"
      : "(min-width: 1376px) 405px, (min-width: 1024px) 30vw";
  return (
    <article className={"editorial-entry entry-" + size}>
      <Link href={`/${kind}s/${slug}`} aria-labelledby={headingId}>
        <div>
          <ViewTransition name={kind + "-cover-" + slug} default="none" share="editorial-morph">
            <div className="studio-image">
              <Image src={image.src} alt={image.alt} fill preload={preload}
                sizes={sizes + ", (min-width: 768px) 44vw, 92vw"}
                placeholder={image.blurDataURL ? "blur" : "empty"} blurDataURL={image.blurDataURL}
                className="object-cover" />
            </div>
          </ViewTransition>
          <PhotoCredit image={image} compact />
        </div>
        <div>
          <p className="entry-meta">{meta}</p>
          <div className="flex items-start justify-between gap-3">
            <Heading id={headingId} className="studio-subtitle">{title}</Heading>
            <ArrowUpRight aria-hidden size={20} className="mt-1 shrink-0" />
          </div>
          {excerpt && <p className="entry-excerpt">{excerpt}</p>}
        </div>
      </Link>
    </article>
  );
}
