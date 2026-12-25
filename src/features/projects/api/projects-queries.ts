export { getPublishedProjects, getProjects, getFeaturedProjects, getProjectBySlug } from "@/server/modules/catalog";

import { getFeaturedProjects, readCatalogSection } from "@/server/modules/catalog";
export const getFeaturedProjectsSection = () => readCatalogSection(getFeaturedProjects);
