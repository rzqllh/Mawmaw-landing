import { photoAttributionSchema } from "../../../shared/content/admin.schema.ts";
import { listProjectRows, readProjectRow, listArticleRows, readArticleRow, listServiceRows, readSettingsRow } from "./catalog.repository";
import { normalizeAboutValues, normalizeArticleContent, normalizeGallery } from "./catalog-compat";
import { readCatalog } from "./catalog-read";
import type { IconName } from "@/lib/icons";
import {
  aboutContent,
  contactContent,
  footerContent,
  heroContent,
  servicesSection,
  siteConfig,
  type Project,
  type Article,
  type Service,
} from "@/data/public-content";
import type { Project as PrismaProject, Article as PrismaArticle, Service as PrismaService, SiteSetting } from "@/shared/db-types";

export function getDefaultSiteSettings(): SiteSetting {
  return {
    id: "global",
    siteName: siteConfig.name,
    siteDescription: siteConfig.description,
    email: "",
    phone: "",
    address: siteConfig.address ?? "",
    socials: {},
    heroTitle: heroContent.title,
    heroDescription: heroContent.description,
    heroImageSrc: heroContent.image.src,
    heroImageAlt: heroContent.image.alt,
    heroImageBlur: heroContent.image.blurDataURL || null,
    heroStatCards: heroContent.statCards,
    aboutLabel: aboutContent.label,
    aboutTitle: aboutContent.title,
    aboutDescription: aboutContent.description,
    aboutImageSrc: aboutContent.image.src,
    aboutImageAlt: aboutContent.image.alt,
    aboutImageBlur: aboutContent.image.blurDataURL || null,
    aboutBadgeTitle: aboutContent.badge?.title ?? null,
    aboutBadgeDesc: aboutContent.badge?.description ?? null,
    aboutValues: aboutContent.values,
    servicesLabel: servicesSection.label,
    servicesTitle: servicesSection.title,
    servicesDesc: servicesSection.description,
    projectsLabel: "PROYEK KAMI",
    projectsTitle: "Karya Unggulan",
    projectsDesc: "Pilihan proyek interior yang telah kami rancang dengan sentuhan personal.",
    articlesLabel: "ARTIKEL KAMI",
    articlesTitle: "Inspirasi & Wawasan",
    articlesDesc: "Catatan dan panduan seputar desain interior dan tata ruang.",
    contactTitle: contactContent.title,
    contactDesc: contactContent.description,
    footerHeadline: footerContent.headline,
    footerSummary: footerContent.summary,
    copyright: footerContent.copyright,
    updatedAt: new Date(),
  };
}

// DTO Mappers
function toProjectDTO(row: PrismaProject): Project {
  const gallery = normalizeGallery(row.gallery);
  const cover = Array.isArray(gallery) ? gallery.find(image=>image.src===row.coverSrc) : undefined;
  const credit = photoAttributionSchema.safeParse(cover?.attribution);
  return {
    ...row,
    coverImage: { src: row.coverSrc, alt: row.coverAlt, width: cover?.width || 1600, height: cover?.height || 1200, blurDataURL: row.coverBlur || undefined, attribution:credit.success?credit.data:undefined, portfolioConcept:cover?.portfolioConcept===true?true:undefined },
    gallery: Array.isArray(gallery)?gallery:[],
    scope: (row.scope ?? []).filter((value): value is string => typeof value === "string"),
  };
}

function toArticleDTO(row: PrismaArticle): Article {
  return {
    ...row,
    coverImage: { src: row.coverSrc, alt: row.coverAlt, width: 1600, height: 1200, blurDataURL: row.coverBlur || undefined },
    content: normalizeArticleContent(row.content),
    publishedAt: row.publishedAt.toISOString(),
  };
}

function toServiceDTO(row: PrismaService): Service {
  return {
    ...row,
    icon: row.icon as IconName,
    image: row.imageSrc ? { src: row.imageSrc, alt: row.imageAlt ?? "", width: 800, height: 600 } : undefined,
  };
}


export async function projects(draft: boolean, featured = false) {
  return readCatalog(async () => {
    const rows = await listProjectRows(featured ? {featured:true,...(draft ? {} : {status:"PUBLISHED"})} : draft ? undefined : {status:"PUBLISHED"}, featured ? 3 : undefined);
    return rows.map(toProjectDTO);
  });
}
export async function project(slug: string, draft: boolean) {
  return readCatalog(async () => {
    const row = await readProjectRow(slug);
    if (!row || (!draft && row.status !== "PUBLISHED")) return null;
    return toProjectDTO(row);
  });
}
export async function articles(draft: boolean, take?:number) {
  return readCatalog(async () => (await listArticleRows(draft ? undefined : {status:"PUBLISHED"},take)).map(toArticleDTO));
}
export async function article(slug: string, draft: boolean) {
  return readCatalog(async () => {
    const row = await readArticleRow(slug);
    if (!row || (!draft && row.status !== "PUBLISHED")) return null;
    return toArticleDTO(row);
  });
}
export async function services() {
  return readCatalog(async () => (await listServiceRows()).map(toServiceDTO));
}
export async function settings() {
  return readCatalog(async () => {
    const row = await readSettingsRow();
    return row ? {...row, aboutValues:normalizeAboutValues(row.aboutValues)} : getDefaultSiteSettings();
  });
}

export async function relatedProjects(slug:string,category:string,draft:boolean) {
  return readCatalog(async ()=> {
    const status = draft ? {} : {status:"PUBLISHED" as const};
    const matches = (await listProjectRows({...status,category},4)).filter(row=>row.slug!==slug);
    const rows = matches.length ? matches : (await listProjectRows(status,4)).filter(row=>row.slug!==slug);
    return rows.slice(0,3).map(toProjectDTO);
  });
}
export async function relatedArticles(slug:string,category:string,draft:boolean) {
  return readCatalog(async ()=> (await listArticleRows({...(draft?{}:{status:"PUBLISHED" as const}),category},4)).filter(row=>row.slug!==slug).slice(0,3).map(toArticleDTO));
}
