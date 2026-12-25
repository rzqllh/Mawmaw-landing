import { unstable_cache } from "next/cache";
import { draftMode } from "next/headers";
import * as service from "./catalog.service";
import { entitySlugSchema } from "@/shared/content";

export const getPublishedProjects = unstable_cache(() => service.projects(false),["projects","published"],{tags:["projects"],revalidate:3600});
export async function getProjects() {
  const draft = (await draftMode()).isEnabled;
  return unstable_cache(() => service.projects(draft),["projects",draft?"draft":"published"],{tags:["projects"],revalidate:3600})();
}
export async function getFeaturedProjects() {
  const draft = (await draftMode()).isEnabled;
  return unstable_cache(() => service.projects(draft,true),["projects-featured",draft?"draft":"published"],{tags:["projects"],revalidate:3600})();
}
export async function getProjectBySlug(slug:string) {
  if(!entitySlugSchema.safeParse(slug).success) return null;
  const draft = (await draftMode()).isEnabled;
  return unstable_cache(() => service.project(slug,draft),["project",slug,draft?"draft":"published"],{tags:["projects",`project-${slug}`],revalidate:3600})();
}
export const getPublishedArticles = unstable_cache(() => service.articles(false),["articles","published"],{tags:["articles"],revalidate:3600});
export async function getArticles() {
  const draft = (await draftMode()).isEnabled;
  return unstable_cache(() => service.articles(draft),["articles",draft?"draft":"published"],{tags:["articles"],revalidate:3600})();
}
export async function getArticleBySlug(slug:string) {
  if(!entitySlugSchema.safeParse(slug).success) return null;
  const draft = (await draftMode()).isEnabled;
  return unstable_cache(() => service.article(slug,draft),["article",slug,draft?"draft":"published"],{tags:["articles",`article-${slug}`],revalidate:3600})();
}
export const getServices = unstable_cache(service.services,["services"],{tags:["services"],revalidate:3600});
export const getSiteSettings = unstable_cache(service.settings,["site-settings"],{tags:["site-settings"],revalidate:3600});
