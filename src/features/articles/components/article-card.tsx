import Link from "next/link";
import { ViewTransition } from "react";
import { isIllustrativeImage } from "@/shared/content/media-url";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";

import type { Article } from "@/data/public-content";
import { BlurImage } from "@/components/ui/blur-image";
import { cn, formatDate } from "@/lib/utils";

type ArticleCardProps = {
  article: Article;
  variant?: "featured" | "default" | "compact";
  featuredLayout?: "split" | "stacked";
  priority?: boolean;
};

export function ArticleCard({
  article,
  variant = "default",
  featuredLayout = "split",
  priority,
}: ArticleCardProps) {
  const isFeatured = variant === "featured";
  const isCompact = variant === "compact";
  const isSplitFeatured = isFeatured && featuredLayout === "split";

  return (
    <article
      className={cn(
        "group overflow-hidden rounded-[var(--radius-card)] glass-surface card-lift",
        isSplitFeatured && "grid md:grid-cols-[1.05fr_0.95fr]",
        isCompact && "grid sm:grid-cols-[11rem_1fr]"
      )}
    >
      <Link href={`/articles/${article.slug}`} className="contents">
        <div
          className={cn(
            "relative overflow-hidden bg-background-muted",
            isSplitFeatured && "min-h-[24rem]",
            isFeatured && !isSplitFeatured && "aspect-[16/9]",
            isCompact && "min-h-[12rem] sm:min-h-0 sm:h-full",
            !isFeatured && !isCompact && "aspect-[16/10]"
          )}
        >
          <ViewTransition name={`article-cover-${article.slug}`} default="none" share="editorial-morph">
            <BlurImage
              src={article.coverImage.src}
              alt={article.coverImage.alt}
              blurDataURL={article.coverImage.blurDataURL}
              fill
              sizes={
                variant === "featured"
                  ? "(min-width: 1024px) 68vw, 100vw"
                  : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              }
              priority={priority}
              className="object-cover img-zoom"
              containerClassName="absolute inset-0"
            />
          </ViewTransition>
          {isIllustrativeImage(article.coverImage) && <span className="absolute right-4 top-4 rounded-md bg-forest-950/90 px-2.5 py-1 text-xs text-white">Foto ilustrasi</span>}
        </div>
        <div
          className={cn(
            "p-5 md:p-6",
            isSplitFeatured && "flex flex-col justify-center md:p-10",
            isFeatured && !isSplitFeatured && "md:p-7",
            isCompact && "md:p-5"
          )}
        >
          <p className="card-eyebrow">
            {article.category} · {formatDate(article.publishedAt)}
          </p>
          <ViewTransition name={`article-title-${article.slug}`} default="none" share="editorial-morph">
            <h3
              className={cn(
                "mt-4 font-serif leading-[1.02] text-forest-900 text-balance",
                isSplitFeatured && "text-4xl md:text-5xl",
                isFeatured && !isSplitFeatured && "text-3xl md:text-4xl",
                isCompact && "text-2xl",
                !isFeatured && !isCompact && "text-2xl"
              )}
            >
              {article.title}
            </h3>
          </ViewTransition>
          <p className="mt-4 text-sm leading-7 text-text-secondary">
            {article.excerpt}
          </p>
          <span className={cn("inline-flex items-center gap-2 text-sm font-semibold text-forest-900", isCompact ? "mt-4" : "mt-6")}>
            Baca artikel
            <ArrowRight
              aria-hidden
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
            />
          </span>
        </div>
      </Link>
    </article>
  );
}
