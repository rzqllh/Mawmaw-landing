import { cache } from "react";
import { getProjects, readCatalogSection } from "@/server/modules/catalog";
export { getPublishedProjects, getProjects, getFeaturedProjects, getProjectBySlug, getRelatedProjects } from "@/server/modules/catalog";

// Navigation, the home selection and the catalog must agree on visibility.
export const getProjectsSection = cache(() => readCatalogSection(getProjects));
