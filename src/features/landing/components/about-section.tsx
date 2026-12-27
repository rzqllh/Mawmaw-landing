import Image from "next/image";
import { PhotoCredit } from "@/components/ui/photo-credit";
import { editorialCopy, customEditorialText } from "@/data/editorial-copy";
import { aboutContent } from "@/data/public-content";
import type { SiteSetting } from "@/shared/db-types";
import { designerProfile as designer } from "@/data/portfolio-reference";

export function AboutSection({ settings }: { settings: SiteSetting }) {
  const studioTitle = editorialCopy("aboutTitle", settings.aboutTitle);
  const studioDescription = editorialCopy("aboutDescription", settings.aboutDescription);
  const badgeTitle = customEditorialText("aboutBadgeTitle", settings.aboutBadgeTitle);
  const badgeDescription = customEditorialText("aboutBadgeDesc", settings.aboutBadgeDesc);
  const values = Array.isArray(settings.aboutValues)
    ? (settings.aboutValues as {title:string;description:string}[]).filter(value =>
        value?.title && value?.description && !aboutContent.values.some(item =>
          item.title === value.title && item.description === value.description))
    : [];
  const customPhoto = settings.aboutImageSrc && !settings.aboutImageSrc.startsWith(aboutContent.image.src.split("?")[0]);
  return (
    <section id="tentang" aria-labelledby="designer-title" className="studio-band">
      <div className="section-container studio-profile">
        <div>
          <p className="studio-label">{designer.role}</p>
          <h2 id="designer-title" tabIndex={-1} className="studio-title">{designer.name}</h2>
          <p className="mt-5 max-w-sm leading-relaxed text-text-secondary">
            {designer.education}<br />{designer.educationPeriod}
          </p>
          {(studioTitle || studioDescription) && <div className="mt-6 border-t border-forest-900/15 pt-5">
            {studioTitle && <h3 className="studio-subtitle">{studioTitle}</h3>}
            {studioDescription && <p className="mt-3 text-sm leading-relaxed text-text-secondary">{studioDescription}</p>}
          </div>}
          {(badgeTitle || badgeDescription) && <div className="mt-5">
            {badgeTitle && <p className="font-semibold">{badgeTitle}</p>}
            {badgeDescription && <p className="mt-2 text-sm leading-relaxed text-text-secondary">{badgeDescription}</p>}
          </div>}
        </div>
        <dl>
          {designer.experience.map(({ title, period, detail }) => (
            <div key={period}>
              <dt><span>{title}</span> <span>{period}</span></dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
        {(customPhoto || values.length > 0) && <div className="profile-extras">
          {customPhoto && <figure>
            <div className="studio-image aspect-[3/2]"><Image src={settings.aboutImageSrc} alt={settings.aboutImageAlt || "Ilustrasi interior studio"} fill sizes="(min-width: 768px) 44vw, 92vw" className="object-cover" /></div>
            <figcaption><PhotoCredit image={{src:settings.aboutImageSrc}} /></figcaption>
          </figure>}
          {values.length > 0 && <div className="grid gap-4 sm:grid-cols-2">
            {values.map(value => <div key={value.title} className="studio-ruled pt-3">
              <h3 className="font-semibold">{value.title}</h3><p className="mt-2 text-sm leading-relaxed text-text-secondary">{value.description}</p>
            </div>)}
          </div>}
        </div>}
      </div>
    </section>
  );
}
