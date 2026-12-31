import { presentArticle } from "@/components/layout/reference-photos";
import { Copy, LocalImage as Image } from "@/components/layout/language";
import { siteConfig } from "@/data/public-content";
import {
  ArticleCard,
  ReadingProgressBar,
  ArticleShare,
  getArticleBySlug,
  getRelatedArticles,
  getPublishedArticles,
} from "@/features/articles";
import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";

import { CaretLeft } from "@phosphor-icons/react/dist/ssr";
import { MediaCaption } from "@/components/layout/public-media";
import { LocalMarkdown as MarkdownContent } from "@/components/layout/local-markdown";
import { formatDate } from "@/lib/utils";

type ArticlePageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export const dynamicParams = true;

export async function generateStaticParams() {
  const articles = await getPublishedArticles();
  return articles.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const source = await getArticleBySlug(slug);
  const article = source && presentArticle(source);

  if (!article) {
    return {
      title: "Artikel Tidak Ditemukan",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: article.title,
    description: article.excerpt,
    alternates: {
      canonical: `/articles/${article.slug}`,
    },
    openGraph: {
      title: article.title,
      description: article.excerpt,
      images: [
        {
          url: article.coverImage.src.replace("w=1600", "w=800"),
          width: article.coverImage.width,
          height: article.coverImage.height,
          alt: article.title,
        },
      ],
      url: `/articles/${article.slug}`,
      siteName: "Mawmaw Interior",
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt,
      images: [article.coverImage.src.replace("w=1600", "w=800")],
    },
  };
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const source = await getArticleBySlug(slug);
  const article = source && presentArticle(source);

  if (!article) {
    notFound();
  }

  const related = (await getRelatedArticles(article.slug, article.category))
    .slice(0, 3)
    .map(presentArticle);
  const cover = article.coverImage;

  return (
    <div className="section-container detail-page">
      <ReadingProgressBar />
      <article id="article-reading-content">
        <header className="journal-heading">
          <Link href="/articles" className="studio-inline">
            <CaretLeft aria-hidden size={16} />
            <Copy>Semua artikel</Copy>
          </Link>
          <p className="entry-meta">
            <Copy>{article.category}</Copy> ·{" "}
            <time dateTime={article.publishedAt}>
              <Copy>{formatDate(article.publishedAt)}</Copy>
            </time>
          </p>
          <h1 className="display-title">
            <Copy>{article.title}</Copy>
          </h1>
          <p className="catalog-description">
            <Copy>{article.excerpt}</Copy>
          </p>
          <figure className="detail-cover" data-cover={slug}>
            <ViewTransition
              name={"article-cover-" + article.slug}
              default="none"
              share="editorial-morph"
            >
              <div className="studio-image">
                <Image
                  src={cover.src}
                  alt={cover.alt}
                  fill
                  preload
                  sizes="(min-width: 1376px) 1250px, 90vw"
                  className="object-cover"
                  placeholder={cover.blurDataURL ? "blur" : "empty"}
                  blurDataURL={cover.blurDataURL}
                />
              </div>
            </ViewTransition>
            <figcaption>
              <MediaCaption image={cover} />
            </figcaption>
          </figure>
        </header>
        <div className="studio-band mx-auto max-w-[64ch]">
          {article.content.length ? (
            <MarkdownContent content={article.content} title={article.title} />
          ) : (
            <p role="status">
              <Copy>Isi artikel belum tersedia.</Copy>
            </p>
          )}
          <div className="studio-ruled mt-8 pt-6">
            <ArticleShare
              title={article.title}
              publicUrl={siteConfig.url + "/articles/" + article.slug}
            />
          </div>
        </div>
      </article>
      <div className="detail-actions studio-ruled">
        <Link className="studio-inline" href="/articles">
          <Copy>Semua artikel</Copy>
        </Link>
        <Link className="studio-action" href="/#kontak">
          <Copy>Diskusikan kebutuhan ruang</Copy>
        </Link>
      </div>
      {related.length > 0 && (
        <section className="studio-band studio-ruled">
          <h2 className="studio-title mb-8">
            <Copy>Artikel terkait</Copy>
          </h2>
          <div className="entry-grid">
            {related.map((item) => (
              <ArticleCard key={item.id} article={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
