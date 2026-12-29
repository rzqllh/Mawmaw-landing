import { editorialCopy } from "@/data/editorial-copy";
import type { SiteSetting } from "@/shared/db-types";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { CatalogUnavailable } from "@/components/feedback/catalog-unavailable";
import { getFeaturedArticlesSectionData } from "../api/articles-queries";
import { ArticleCard } from "./article-card";

export async function FeaturedArticlesSection({ settings }: { settings: SiteSetting }) {
  const result = await getFeaturedArticlesSectionData();
  const articles = result.status === "ready" ? result.data : [];
  return (
    <section id="artikel" className="studio-band studio-ruled" aria-labelledby="articles-title">
      <div className="section-container">
        <div className="studio-section-heading">
          <h2 id="articles-title" className="studio-title" tabIndex={-1}>{editorialCopy("articlesTitle", settings.articlesTitle)}</h2>
          {articles.length > 0 && (
            <Link className="studio-inline" href="/articles">Semua artikel <ArrowRight aria-hidden size={18} /></Link>
          )}
        </div>
        {articles.length > 0 && editorialCopy("articlesDesc", settings.articlesDesc) && <p className="mb-8 max-w-[65ch] leading-relaxed text-text-secondary">{editorialCopy("articlesDesc", settings.articlesDesc)}</p>}
        {result.status === "unavailable" ? <CatalogUnavailable label="Artikel" /> : articles.length ? (
          <div className="entry-grid">{articles.map(article => <ArticleCard key={article.id} article={article} />)}</div>
        ) : <p>Belum ada artikel yang diterbitkan.</p>}
      </div>
    </section>
  );
}
