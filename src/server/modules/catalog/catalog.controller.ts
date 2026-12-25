import { unstable_cache } from "next/cache";
import { draftMode } from "next/headers";
import * as service from "./catalog.service";
import { CatalogUnavailableError } from "./catalog-read";
import { entitySlugSchema } from "@/shared/content";

export const getPublishedProjects = unstable_cache(() => service.projects(false),["catalog-v2","projects","published"],{tags:["projects"],revalidate:3600});
export async function getProjects() {
  const draft = (await draftMode()).isEnabled;
  return unstable_cache(() => service.projects(draft),["catalog-v2","projects",draft?"draft":"published"],{tags:["projects"],revalidate:3600})();
}
export async function getFeaturedProjects() {
  const draft = (await draftMode()).isEnabled;
  return unstable_cache(() => service.projects(draft,true),["catalog-v2","projects-featured",draft?"draft":"published"],{tags:["projects"],revalidate:3600})();
}
export async function getProjectBySlug(slug:string) {
  if(!entitySlugSchema.safeParse(slug).success) return null;
  const draft = (await draftMode()).isEnabled;
  return unstable_cache(() => service.project(slug,draft),["catalog-v2","project",slug,draft?"draft":"published"],{tags:["projects",`project-${slug}`],revalidate:3600})();
}
export const getPublishedArticles = unstable_cache(() => service.articles(false),["catalog-v2","articles","published"],{tags:["articles"],revalidate:3600});
export async function getArticles() {
  const draft = (await draftMode()).isEnabled;
  return unstable_cache(() => service.articles(draft),["catalog-v2","articles",draft?"draft":"published"],{tags:["articles"],revalidate:3600})();
}
export async function getArticleBySlug(slug:string) {
  if(!entitySlugSchema.safeParse(slug).success) return null;
  const draft = (await draftMode()).isEnabled;
  return unstable_cache(() => service.article(slug,draft),["catalog-v2","article",slug,draft?"draft":"published"],{tags:["articles",`article-${slug}`],revalidate:3600})();
}
export const getServices = unstable_cache(service.services,["catalog-v2","services"],{tags:["services"],revalidate:3600});
const getCachedSettings = unstable_cache(service.settings,["catalog-v2","site-settings"],{tags:["site-settings"],revalidate:3600});
export async function getSiteSettings() {
  try { return await getCachedSettings(); }
  catch (error) {
    if (error instanceof CatalogUnavailableError) return service.getDefaultSiteSettings();
    throw error;
  }
}
