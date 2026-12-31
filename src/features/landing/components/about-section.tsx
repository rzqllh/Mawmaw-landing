import { Copy, LocalImage as Image } from "@/components/layout/language";

import Link from "next/link";
import { PhotoCredit } from "@/components/layout/public-credit";
import { editorialCopy, customEditorialText } from "@/data/editorial-copy";
import { MediaCaption } from "@/components/layout/public-media";
import { aboutContent, type Project } from "@/data/public-content";
import type { SiteSetting } from "@/shared/db-types";
import { designerProfile as designer } from "@/data/portfolio-reference";

export function AboutSection({
  settings,
  example,
  compact = false,
}: {
  settings: SiteSetting;
  example?: Project;
  compact?: boolean;
}) {
  if (compact)
    return (
      <section
        className="section-container approach"
        id="tentang"
        aria-labelledby="designer-title"
      >
        <h2 className="studio-title" id="designer-title" tabIndex={-1}>
          <Copy>Cara Aisyah merancang ruang</Copy>
        </h2>
        <div>
          <p>
            <Copy>
              Siapa yang memasak di rumah? Kalau dua orang sering menyiapkan
              makan bersama, Aisyah mempertimbangkan jarak antarkabinet saat
              laci terbuka.
            </Copy>
          </p>
          <Link href="/about" className="studio-inline">
            <Copy>Kenal lebih dekat dengan Aisyah</Copy>
          </Link>
        </div>
      </section>
    );
  const studioTitle = editorialCopy("aboutTitle", settings.aboutTitle);
  const studioDescription = editorialCopy(
    "aboutDescription",
    settings.aboutDescription,
  );
  const badgeTitle = customEditorialText(
    "aboutBadgeTitle",
    settings.aboutBadgeTitle,
  );
  const badgeDescription = customEditorialText(
    "aboutBadgeDesc",
    settings.aboutBadgeDesc,
  );
  const values = Array.isArray(settings.aboutValues)
    ? (settings.aboutValues as { title: string; description: string }[]).filter(
        (value) =>
          value?.title &&
          value?.description &&
          !aboutContent.values.some(
            (item) =>
              item.title === value.title &&
              item.description === value.description,
          ),
      )
    : [];
  const customPhoto =
    settings.aboutImageSrc &&
    !settings.aboutImageSrc.startsWith(aboutContent.image.src.split("?")[0]);
  return (
    <section
      id="tentang"
      aria-labelledby="designer-title"
      className="studio-band profile-page"
    >
      <div className="section-container studio-profile">
        <div>
          <h1 id="designer-title" className="display-title">
            {designer.name}
          </h1>
          <p className="lead">
            <Copy>{designer.role}</Copy>
          </p>
          <p>
            <Copy>
              Aisyah merancang interior mulai dari denah hingga visualisasi 3D.
              Di dapur, misalnya, letak laci ikut menentukan seberapa leluasa
              dua orang bisa memasak bersama.
            </Copy>
          </p>
          <Link href="/consultation" className="studio-inline mt-4">
            <Copy>Mulai konsultasi</Copy>
          </Link>
          {(studioTitle || studioDescription) && (
            <div className="mt-6 border-t border-forest-900/15 pt-5">
              {studioTitle && (
                <h3 className="studio-subtitle">
                  <Copy>{studioTitle}</Copy>
                </h3>
              )}
              {studioDescription && (
                <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                  <Copy>{studioDescription}</Copy>
                </p>
              )}
            </div>
          )}
          {(badgeTitle || badgeDescription) && (
            <div className="mt-5">
              {badgeTitle && (
                <p className="font-semibold">
                  <Copy>{badgeTitle}</Copy>
                </p>
              )}
              {badgeDescription && (
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  <Copy>{badgeDescription}</Copy>
                </p>
              )}
            </div>
          )}
        </div>
        {example && (
          <figure>
            <Link href={"/projects/" + example.slug}>
              <Image
                src={example.coverImage.src}
                width={example.coverImage.width}
                height={example.coverImage.height}
                preload
                sizes="(min-width:900px) 54vw, 92vw"
                alt={example.coverImage.alt}
              />
            </Link>
            <figcaption>
              <MediaCaption image={example.coverImage} />
              <p>
                <Copy>
                  Satu sisi meja untuk menyiapkan makanan, sisi lainnya untuk
                  duduk menemani.
                </Copy>
              </p>
              <Link
                className="studio-inline"
                href={"/projects/" + example.slug}
              >
                <Copy>Lihat rancangan</Copy>
              </Link>
            </figcaption>
          </figure>
        )}
        <div className="profile-history">
          <div>
            <h2 className="studio-title">
              <Copy>Pendidikan dan pengalaman</Copy>
            </h2>
            <p className="mt-5">
              <Copy>{designer.education}</Copy> ·{" "}
              <Copy>{designer.educationPeriod}</Copy>
            </p>
          </div>
          <dl>
            {designer.experience.map(({ title, period, detail }) => (
              <div key={period}>
                <dt>
                  <span>
                    <Copy>{title}</Copy>
                  </span>{" "}
                  <span>
                    <Copy>{period}</Copy>
                  </span>
                </dt>
                <dd>
                  <Copy>{detail}</Copy>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        {(customPhoto || values.length > 0) && (
          <div className="profile-extras">
            {customPhoto && (
              <figure>
                <div className="studio-image aspect-[3/2]">
                  <Image
                    src={settings.aboutImageSrc}
                    alt={settings.aboutImageAlt || "Ilustrasi interior studio"}
                    fill
                    sizes="(min-width: 768px) 44vw, 92vw"
                    className="object-cover"
                  />
                </div>
                <figcaption>
                  <PhotoCredit image={{ src: settings.aboutImageSrc }} />
                </figcaption>
              </figure>
            )}
            {values.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2">
                {values.map((value) => (
                  <div key={value.title} className="studio-ruled pt-3">
                    <h3 className="font-semibold">
                      <Copy>{value.title}</Copy>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                      <Copy>{value.description}</Copy>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
