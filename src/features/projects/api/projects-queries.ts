export { getPublishedProjects, getProjects, getFeaturedProjects, getProjectBySlug, getRelatedProjects } from "@/server/modules/catalog";

import { getProjects, getFeaturedProjects, readCatalogSection } from "@/server/modules/catalog";
export const getFeaturedProjectsSection = () => readCatalogSection(getFeaturedProjects);

export const getProjectsSection = () => readCatalogSection(getProjects);
