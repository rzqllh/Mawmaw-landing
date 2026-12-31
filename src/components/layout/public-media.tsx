import { Copy } from "@/components/layout/language";
import type { ImageAsset } from "@/data/public-content";
import { PhotoCredit } from "@/components/layout/public-credit";
import { isIllustrativeImage } from "@/shared/content/media-url";

type Media = Pick<ImageAsset, "src" | "attribution"> & Partial<Pick<ImageAsset, "alt" | "portfolioConcept">>;

export function MediaCaption({ image, compact }: { image: Media; compact?: boolean }) {
  if (isIllustrativeImage(image)) return <PhotoCredit image={image} compact={compact} />;
  // The catalog has no render flag. Only repeat explicit editorial labels.
  const render = /^(?:render(?:ing)?(?: 3d)?|visualisasi 3d)\b/i.test(image.alt?.trim() ?? "");
  if (!render && !image.portfolioConcept) return null;
  return <span className="photo-credit"><Copy>{render ? (image.portfolioConcept ? "Konsep · Render 3D" : "Render 3D") : "Konsep desain"}</Copy></span>;
}
