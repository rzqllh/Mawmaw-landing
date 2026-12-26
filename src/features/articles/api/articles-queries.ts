export { getPublishedArticles, getArticles, getArticleBySlug, getRelatedArticles } from "@/server/modules/catalog";

import { getArticles, getRecentArticles, readCatalogSection } from "@/server/modules/catalog";
export const getFeaturedArticlesSectionData = () => readCatalogSection(getRecentArticles);

export const getArticlesSection = () => readCatalogSection(getArticles);
