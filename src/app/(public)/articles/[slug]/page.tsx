import { ArticleCard, ReadingProgressBar, ArticleShare, getArticleBySlug, getRelatedArticles, getPublishedArticles } from "@/features/articles";
import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import { ArrowRight, CaretLeft } from "@phosphor-icons/react/dist/ssr";

import { isIllustrativeImage } from "@/shared/content/media-url";
import { MarkdownContent } from "@/components/ui/markdown-content";
import { Button } from "@/components/ui/button";
import { BlurImage } from "@/components/ui/blur-image";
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
  const article = await getArticleBySlug(slug);

  if (!article) {
    return {
      title: "Artikel Tidak Ditemukan",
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
          width: 800,
          height: 600,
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
  const article = await getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const relatedArticles = await getRelatedArticles(article.slug,article.category);

  return (
    <>
      <ReadingProgressBar />
      <article id="article-reading-content">
        <header className="section-container pt-32 md:pt-40">
          <Button asChild variant="ghost" size="sm" className="mb-8">
            <Link href="/articles">
              <CaretLeft aria-hidden className="h-4 w-4" />
              Kembali
            </Link>
          </Button>
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase text-gold-700">
              {article.category} · {formatDate(article.publishedAt)}
            </p>
            <ViewTransition name={`article-title-${article.slug}`} default="none" share="editorial-morph">
              <h1 className="mt-5 font-serif text-[clamp(3rem,7vw,7rem)] leading-[0.9] text-forest-900 text-balance">
                {article.title}
              </h1>
            </ViewTransition>
            <p className="mt-6 max-w-2xl text-base leading-8 text-text-secondary md:text-lg">
              {article.excerpt}
            </p>
          </div>
          <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-2xl bg-background-muted shadow-soft">
            <ViewTransition name={`article-cover-${article.slug}`} default="none" share="editorial-morph">
              <BlurImage
                src={article.coverImage.src}
                alt={article.coverImage.alt}
                blurDataURL={article.coverImage.blurDataURL}
                fill
                priority
                sizes="100vw"
                className="object-cover"
                containerClassName="absolute inset-0"
              />
            </ViewTransition>
          </div>
          {isIllustrativeImage(article.coverImage) && <p className="mt-3 text-sm text-text-secondary">Foto ilustrasi. {article.coverImage.attribution ? <>Foto oleh <a className="underline underline-offset-4" href={article.coverImage.attribution.sourceUrl} target="_blank" rel="noreferrer">{article.coverImage.attribution.photographer} di Unsplash</a>.</> : "Kredit fotografer belum tercatat."}</p>}
        </header>

        <section className="section-container py-16 md:py-24">
          <div className="mx-auto max-w-3xl">
            {article.content.length ? <MarkdownContent content={article.content} title={article.title} variant="article" /> : <p role="status" className="text-text-secondary">Isi artikel belum tersedia.</p>}
            <div className="mt-16 border-t border-forest-900/10 pt-8">
              <ArticleShare title={article.title} />
            </div>
          </div>
        </section>
      </article>

      <section className="bg-background-muted">
        <div className="section-container py-16 md:py-24">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase text-gold-700">
                Bacaan Terkait
              </p>
              <h2 className="mt-4 font-serif text-4xl leading-none text-forest-900 md:text-6xl">
                {relatedArticles.length ? "Wawasan lain untuk ruang Anda." : "Diskusikan kebutuhan ruang Anda."}
              </h2>
            </div>
            <Button asChild variant="secondary">
              <Link href="/#kontak">
                Tanyakan Kebutuhan Ruang
              </Link>
            </Button>
          </div>
          {relatedArticles.length ? (
            <div className="grid gap-5 md:grid-cols-3">
              {relatedArticles.map((item) => (
                <ArticleCard key={item.id} article={item} />
              ))}
            </div>
          ) : (
            <Button asChild variant="secondary">
              <Link href="/articles" className="group">
                Semua Artikel
                <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          )}
        </div>
      </section>
    </>
  );
}
