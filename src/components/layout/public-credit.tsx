import { Copy } from "@/components/layout/language";
import type { ImageAsset } from "@/data/public-content";
import { illustrationCredit, isIllustrativeImage } from "@/shared/content/media-url";

type CreditProps = {
  image: Pick<ImageAsset, "src" | "attribution">;
  compact?: boolean;
};

export function PhotoCredit({ image, compact = false }: CreditProps) {
  if (!isIllustrativeImage(image)) return null;
  const credit = illustrationCredit(image);
  return (
    <span className="photo-credit">
      <Copy>Foto ilustrasi</Copy>
      {!credit && !compact && <> <Copy>· Kredit fotografer belum tercatat</Copy></>}
      {credit && <> · {compact ? credit.photographer :
        <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer">
          {credit.photographer} <Copy>di</Copy> {credit.source}<span className="sr-only"> <Copy>(tab baru)</Copy></span>
        </a>}
      </>}
    </span>
  );
}
