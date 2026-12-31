import { Copy } from "@/components/layout/language";
import { editorialCopy } from "@/data/editorial-copy";
import type { SiteSetting } from "@/shared/db-types";
import Link from "next/link";

import { CatalogUnavailable } from "@/components/feedback/catalog-unavailable";
import { getFeaturedArticlesSectionData } from "../api/articles-queries";
import { EditorialEntry } from "@/components/layout/editorial-entry";
import { presentArticle } from "@/components/layout/reference-photos";

export async function FeaturedArticlesSection({
  settings,
}: {
  settings: SiteSetting;
}) {
  const result = await getFeaturedArticlesSectionData();
  const articles = result.status === "ready" ? result.data : [];
  return (
    <section
      id="artikel"
      className="home-reading"
      aria-labelledby="articles-title"
    >
      <div className="section-container">
        <div className="studio-section-heading">
          <h2 id="articles-title" className="studio-title" tabIndex={-1}>
            <Copy>
              {editorialCopy("articlesTitle", settings.articlesTitle)}
            </Copy>
          </h2>
          {articles.length > 0 && (
            <Link className="studio-inline" href="/articles">
              <Copy>Semua artikel</Copy>
            </Link>
          )}
        </div>
        {articles.length > 0 &&
          editorialCopy("articlesDesc", settings.articlesDesc) && (
            <p className="mb-8 max-w-[65ch] leading-relaxed text-text-secondary">
              <Copy>
                {editorialCopy("articlesDesc", settings.articlesDesc)}
              </Copy>
            </p>
          )}
        {result.status === "unavailable" ? (
          <CatalogUnavailable label="Artikel" />
        ) : articles.length ? (
          <div className="journal-preview">
            {articles
              .slice(0, 3)
              .map(presentArticle)
              .map((a, i) => (
                <EditorialEntry
                  key={a.id}
                  kind="article"
                  slug={a.slug}
                  title={a.title}
                  meta=""
                  image={a.coverImage}
                  size={i ? "support" : "lead"}
                />
              ))}
          </div>
        ) : (
          <p>
            <Copy>Belum ada artikel yang diterbitkan.</Copy>
          </p>
        )}
      </div>
    </section>
  );
}
