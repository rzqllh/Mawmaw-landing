export { getPublishedArticles, getArticles, getArticleBySlug } from "@/server/modules/catalog";

import { getArticles, readCatalogSection } from "@/server/modules/catalog";
export const getFeaturedArticlesSectionData = () => readCatalogSection(getArticles);
