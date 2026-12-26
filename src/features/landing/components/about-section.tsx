import Image from "next/image";
import { isIllustrativeImage } from "@/shared/content/media-url";
import { Reveal } from "@/components/motion/reveal";
import { IconGlyph, IconName } from "@/lib/icons";
import { designerProfile } from "@/data/portfolio-reference";
import { getSiteSettings } from "@/features/settings";

export async function AboutSection() {
  const settings = await getSiteSettings();
  const aboutValues = settings.aboutValues as { title: string, description: string, icon: string }[];

  return (
    <section id="tentang" className="relative py-16 sm:py-20 md:py-24 lg:py-28 bg-[#FAF8F5] border-t border-forest-900/[0.08]">
      <div className="section-container relative z-10 w-full">

        <div className="flex w-full flex-col items-center gap-10 lg:flex-row lg:gap-16">
          <Reveal className="relative h-[50dvh] min-h-80 w-full shrink-0 overflow-hidden rounded-2xl border border-forest-900/10 lg:h-[70dvh] lg:max-h-[700px] lg:w-[45%]">
            <Image
              src={settings.aboutImageSrc}
              alt={settings.aboutImageAlt}
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              placeholder={settings.aboutImageBlur ? "blur" : "empty"}
              blurDataURL={settings.aboutImageBlur || undefined}
              className="object-cover saturate-[0.9] contrast-[1.05]"
            />
            <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-black/10 pointer-events-none" />
            {(isIllustrativeImage({src:settings.aboutImageSrc})) && <span className="absolute bottom-4 left-4 rounded-md bg-forest-950/90 px-2.5 py-1 text-xs text-white">Foto ilustrasi</span>}
          </Reveal>

          <div className="flex h-auto w-full flex-col justify-center pb-4 pr-2 lg:w-[55%] lg:pb-0">
            <Reveal delay={0.1} className="shrink-0">
              <div className="flex items-center gap-2.5 mb-2.5">
                <span className="text-[0.65rem] lg:text-[0.75rem] font-bold tracking-[0.22em] uppercase text-gold-700">
                  {settings.aboutLabel || "TENTANG MAWMAW"}
                </span>
                <span className="inline-block h-px w-8 bg-gold-700/40" />
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl xl:text-6xl leading-[1.08] text-forest-900 tracking-tight text-balance">
                {settings.aboutTitle}
              </h2>
              <div className="mt-5 h-px w-12 bg-gold-500/80" />
              <p className="mt-5 text-sm sm:text-base lg:text-lg leading-relaxed text-text-secondary text-pretty">
                {settings.aboutDescription}
              </p>
            </Reveal>

            <Reveal className="mt-9 border-y border-forest-900/15 py-6">
              <p className="text-xs font-semibold uppercase tracking-[0.13em] text-gold-700">Profil desainer</p>
              <h3 className="mt-3 font-serif text-3xl text-forest-900">{designerProfile.name}</h3>
              <p className="mt-1 text-sm text-text-secondary">{designerProfile.role}</p>
              <dl className="mt-6 space-y-4 text-sm">
                <div><dt className="font-semibold text-forest-900">{designerProfile.education}</dt><dd className="mt-1 text-text-secondary">{designerProfile.educationPeriod}</dd></div>
                {designerProfile.experience.map(item=>(
                  <div key={item.period}><dt className="font-semibold text-forest-900">{item.title}</dt><dd className="mt-1 text-text-secondary">{item.period} · {item.detail}</dd></div>
                ))}
              </dl>
            </Reveal>
            <div className="mt-8 grid sm:grid-cols-2 gap-x-6 gap-y-5 shrink-0">
              {aboutValues.map((value, i) => (
                <Reveal key={value.title} delay={0.4 + (i * 0.1)}>
                  <div className="border-t border-forest-900/10 pt-4">
                    <div className="mb-2 flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center text-gold-700">
                        <IconGlyph name={(value.icon as IconName) || "heart"} className="h-3.5 w-3.5" weight="fill" />
                      </div>
                      <h3 className="font-semibold text-sm text-forest-900">{value.title}</h3>
                    </div>
                    <p className="text-sm leading-relaxed text-text-secondary">
                      {value.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
