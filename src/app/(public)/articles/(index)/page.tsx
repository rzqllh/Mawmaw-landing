import { presentArticle } from "@/components/layout/reference-photos";
import { LocalSection } from "@/components/layout/language";
import type { Metadata } from "next";
import { ArticleCard, getArticlesSection } from "@/features/articles";
import { CatalogUnavailable } from "@/components/feedback/catalog-unavailable";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageHero } from "@/components/layout/page-hero";
import {
  CatalogFilters,
  filterCatalog,
} from "@/components/layout/catalog-filters";

export const metadata: Metadata = {
  title: "Artikel interior",
  description:
    "Catatan desain Mawmaw Interior tentang tata ruang, pencahayaan, warna, dan material.",
};

type Props = { searchParams: Promise<{ category?: string | string[] }> };

export default async function ArticlesPage({ searchParams }: Props) {
  const [result, params] = await Promise.all([
    getArticlesSection(),
    searchParams,
  ]);
  const articles =
    result.status === "ready" ? result.data.map(presentArticle) : [];
  const { categories, current, visible } = filterCatalog(
    articles,
    params.category,
  );
  const first = visible.find((article) => article.featured) ?? visible[0];
  const ordered = first
    ? [first, ...visible.filter((article) => article.id !== first.id)]
    : [];
  return (
    <>
      <PageHero
        title="Artikel interior"
        description={
          articles.length
            ? "Temukan cara memilih warna, mengatur cahaya, dan menata perabot di rumah."
            : undefined
        }
      >
        <CatalogFilters
          path="/articles"
          categories={categories}
          current={current}
        />
      </PageHero>
      <LocalSection
        className="section-container catalog-results"
        aria-label="Daftar artikel"
      >
        {result.status === "unavailable" ? (
          <CatalogUnavailable label="Artikel" />
        ) : ordered.length ? (
          <div className="journal-index">
            {ordered.map((article, index) => (
              <ArticleCard
                key={article.id}
                article={article}
                catalog
                preload={index === 0}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Belum ada artikel yang diterbitkan."
            description="Anda tetap bisa bertanya tentang penataan ruang atau pilihan material."
            href="/#kontak"
            action="Diskusikan kebutuhan ruang"
          />
        )}
      </LocalSection>
    </>
  );
}
