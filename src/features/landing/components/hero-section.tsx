import { MagneticAction } from "@/components/motion/magnetic-action";
import Image from "next/image";
import { ArrowDownRight } from "@phosphor-icons/react/dist/ssr";
import { PhotoCredit } from "@/components/ui/photo-credit";
import type { SiteSetting } from "@/shared/db-types";
import { heroCopy } from "../hero-copy";

export function HeroSection({ settings }: { settings: SiteSetting }) {
  const { title, description, image } = heroCopy(settings);
  return (
    <section id="home-hero" aria-labelledby="studio-title" className="section-container studio-hero">
      <div className="studio-intro">
        <h1 id="studio-title" className="display-title">{title}</h1>
        <p>{description}</p>
        <MagneticAction href="/#kontak">
          Diskusikan kebutuhan ruang <ArrowDownRight aria-hidden size={20} />
        </MagneticAction>
      </div>
      <figure>
        <div className="hero-photo">
          <Image src={image.src} alt={image.alt || ""} fill preload
            sizes="(min-width: 1376px) 730px, (min-width: 1024px) 53vw, (min-width: 768px) 48vw, 92vw"
            placeholder={image.blurDataURL ? "blur" : "empty"} blurDataURL={image.blurDataURL}
            className="object-cover" />
        </div>
        <figcaption><PhotoCredit image={image} /></figcaption>
      </figure>
    </section>
  );
}
