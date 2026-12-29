import type { ImageAsset } from "../../../data/public-content.ts";
import { photoAttributionSchema } from "../../../shared/content/admin.schema.ts";
import { isSupportedImageUrl } from "../../../shared/content/media-url.ts";

const object = (value: unknown): value is Record<string, unknown> => Boolean(value && typeof value === "object" && !Array.isArray(value));
const nonempty = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;
const dimension = (value: unknown, fallback: number) => typeof value === "number" && Number.isFinite(value) && value > 0 ? value : fallback;

export function normalizeArticleContent(value: unknown): string[] {
  return (Array.isArray(value) ? value : [value]).filter(nonempty);
}

export function normalizeAboutValues(value: unknown) {
  return (Array.isArray(value) ? value : []).flatMap(item =>
    object(item) && nonempty(item.title) && nonempty(item.description)
      ? [{title:item.title,description:item.description,...(nonempty(item.icon) ? {icon:item.icon} : {})}]
      : []);
}

export function normalizeGallery(value: unknown): ImageAsset[] {
  return (Array.isArray(value) ? value : []).flatMap(item => {
    if (!object(item) || !nonempty(item.src) || !isSupportedImageUrl(item.src)) return [];
    const credit=photoAttributionSchema.safeParse(item.attribution);
    return [{
      src:item.src, alt:typeof item.alt === "string" ? item.alt : "",
      width:dimension(item.width,1600),height:dimension(item.height,1200),
      ...(typeof item.blurDataURL === "string" && item.blurDataURL.startsWith("data:image/") ? {blurDataURL:item.blurDataURL} : {}),
      ...(credit.success ? {attribution:credit.data} : {}),
      ...(item.portfolioConcept === true ? {portfolioConcept:true as const} : {}),
    }];
  });
}
