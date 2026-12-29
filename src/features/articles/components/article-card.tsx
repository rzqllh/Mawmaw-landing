import { EditorialEntry } from "@/components/layout/editorial-entry";
import type { Article } from "@/data/public-content";
import { formatDate } from "@/lib/utils";

type ArticleCardProps = { article: Article; catalog?: boolean; preload?: boolean };

export function ArticleCard({ article, catalog, preload }: ArticleCardProps) {
  return (
    <EditorialEntry kind="article" slug={article.slug} title={article.title}
      meta={[article.category, formatDate(article.publishedAt)].filter(Boolean).join(" · ")}
      image={article.coverImage} excerpt={article.excerpt}
      catalog={catalog} preload={preload} />
  );
}
