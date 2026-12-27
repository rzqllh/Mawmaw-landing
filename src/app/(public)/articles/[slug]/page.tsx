import { siteConfig } from "@/data/public-content";
import { ArticleCard, ReadingProgressBar, ArticleShare, getArticleBySlug, getRelatedArticles, getPublishedArticles } from "@/features/articles";
import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import Image from "next/image";
import { ArrowRight, CaretLeft } from "@phosphor-icons/react/dist/ssr";
import { PhotoCredit } from "@/components/ui/photo-credit";
import { MarkdownContent } from "@/components/ui/markdown-content";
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

  const related = await getRelatedArticles(article.slug, article.category);
  const cover = article.coverImage;

  return (
    <div className="section-container detail-page">
      <ReadingProgressBar />
      <article id="article-reading-content">
        <header>
          <Link href="/articles" className="studio-inline"><CaretLeft aria-hidden size={16} />Semua artikel</Link>
          <p className="entry-meta">{article.category} · <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time></p>
          <h1 className="display-title">{article.title}</h1>
          <p className="catalog-description">{article.excerpt}</p>
          <figure className="detail-cover">
            <ViewTransition name={"article-cover-" + article.slug} default="none" share="editorial-morph">
              <div className="studio-image">
                <Image src={cover.src} alt={cover.alt} fill preload
                  sizes="(min-width: 1376px) 1250px, 90vw" className="object-cover"
                  placeholder={cover.blurDataURL ? "blur" : "empty"} blurDataURL={cover.blurDataURL} />
              </div>
            </ViewTransition>
            <figcaption><PhotoCredit image={cover} /></figcaption>
          </figure>
        </header>
        <div className="studio-band mx-auto max-w-[66ch]">
          {article.content.length ? <MarkdownContent content={article.content} title={article.title} />
            : <p role="status">Isi artikel belum tersedia.</p>}
          <div className="studio-ruled mt-8 pt-6">
            <ArticleShare title={article.title} publicUrl={siteConfig.url + "/articles/" + article.slug} />
          </div>
        </div>
      </article>
      {related.length > 0 && (
        <section className="studio-band studio-ruled">
          <h2 className="studio-title mb-8">Artikel terkait</h2>
          <div className="entry-grid">
            {related.map(item => <ArticleCard key={item.id} article={item} />)}
          </div>
        </section>
      )}
      <div className="detail-actions studio-ruled">
        <Link className="studio-inline" href="/articles">Semua artikel</Link>
        <Link className="studio-action" href="/#kontak">Diskusikan kebutuhan ruang <ArrowRight aria-hidden size={18} /></Link>
      </div>
    </div>
  );
}
