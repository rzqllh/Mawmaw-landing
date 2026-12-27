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
      Foto ilustrasi
      {!credit && !compact && <> · Kredit fotografer belum tercatat</>}
      {credit && <> · {compact ? credit.photographer :
        <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer">
          {credit.photographer} di {credit.source}<span className="sr-only"> (tab baru)</span>
        </a>}
      </>}
    </span>
  );
}
