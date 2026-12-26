"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowDown } from "@phosphor-icons/react/dist/ssr";

import { isIllustrativeImage } from "@/shared/content/media-url";
import { createStudioWhatsappHref } from "@/lib/whatsapp";
import { ConfirmWhatsappLink } from "@/components/ui/confirm-whatsapp-link";
import type { SiteSetting } from "@/shared/db-types";

export function HeroSection({ settings }: { settings: SiteSetting }) {
  const whatsappHref = createStudioWhatsappHref(settings.phone,"Halo Mawmaw Interior, saya ingin konsultasi desain interior.");
  const ContactLink = whatsappHref ? ConfirmWhatsappLink : Link;
  const heroImage =
    settings.heroImageSrc ||
    "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=2400&q=85";

  return (
    <section
      id="home-hero"
      className="relative isolate flex min-h-dvh flex-col justify-between overflow-hidden bg-forest-900 text-[#FDFBF7]"
    >
      {/* Background photography */}
      <div
        aria-hidden
        className="absolute inset-0"
      >
        <Image
          src={heroImage}
          alt={settings.heroImageAlt || "Desain interior hunian elegan dan hangat oleh Mawmaw Interior"}
          fill
          sizes="100vw"
          priority
          fetchPriority="high"
          placeholder={settings.heroImageBlur ? "blur" : "empty"}
          blurDataURL={settings.heroImageBlur || undefined}
          className="object-cover object-center saturate-[0.92] contrast-[1.03]"
        />
      </div>

      {/* Text legibility over photography */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-forest-900/50 via-forest-900/15 to-forest-900/75"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-forest-950/65 via-forest-950/30 to-transparent"
      />

      {/* Main hero */}
      <div className="section-container relative z-10 flex min-h-dvh w-full flex-col justify-between pt-[calc(env(safe-area-inset-top,0px)+5.5rem)] sm:pt-32 pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)] sm:pb-10">
        {/* Hero content */}
        <div
          className="editorial-enter my-auto w-full max-w-3xl py-4 sm:py-8"
        >
          <div
            className="flex flex-col items-start"
          >
            {/* Studio location */}
            <div
              className="mb-4 sm:mb-6 flex flex-col items-start gap-1"
            >
              <span className="text-xs font-medium tracking-wide text-text-inverse/90">
                Studio desain interior
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium tracking-wide text-text-inverse/90">
                  Jakarta
                </span>
                <span className="inline-block h-px w-8 sm:w-12 bg-stone-300/50" />
              </div>
            </div>

            {/* Headline */}
            <h1
              className="font-serif text-[clamp(2.15rem,5.5vw,4.5rem)] leading-[1.12] sm:leading-[1.1] font-normal tracking-[-0.015em] text-[#FDFBF7] max-w-2xl text-balance"
            >
              {settings.heroTitle || "Ruang yang mengerti cara Anda hidup."}
            </h1>

            {/* Description */}
            <p
              className="mt-4 sm:mt-6 max-w-xl text-sm sm:text-base md:text-lg leading-relaxed text-[#E5DFD7]/90 text-pretty"
            >
              {settings.heroDescription ||
                "Desain interior yang personal, fungsional, dan mencerminkan siapa Anda."}
            </p>

            {/* Actions */}
            <div
              className="mt-7 sm:mt-9 flex flex-wrap items-center gap-4 sm:gap-6"
            >
              {/* Primary action */}
              <ContactLink
                href={whatsappHref || "/#kontak"}
                className="group inline-flex max-w-max items-center rounded-full bg-[#13251B]/95 hover:bg-[#1A3326] border border-white/20 hover:border-gold-400/50 text-white shadow-xl backdrop-blur-md transition-[transform,background-color,border-color] duration-200 min-h-[48px] pl-1.5 pr-5 py-1.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-400 active:scale-[0.98]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 group-hover:bg-gold-500/20 text-gold-300 transition-colors">
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    weight="bold"
                  />
                </span>
                <span className="mx-3 h-4 w-px bg-white/20" />
                <span className="text-sm font-semibold tracking-wide text-[#FDFBF7]">
                  {whatsappHref ? "Konsultasi via WhatsApp" : "Ceritakan kebutuhan ruang"}
                </span>
              </ContactLink>

              {/* Secondary action */}
              <Link
                href="#proyek"
                className="inline-flex items-center text-sm font-medium text-[#E2DCD5] hover:text-white underline underline-offset-8 decoration-white/35 hover:decoration-gold-400 transition-[transform,color,text-decoration-color] duration-200 min-h-[44px] px-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-400 active:scale-[0.98]"
              >
                Lihat proyek
              </Link>
            </div>
          </div>
        </div>

        <div className="flex items-end justify-between gap-3 pt-5">
          {isIllustrativeImage({src:heroImage}) ? <span className="rounded-md bg-forest-950/90 px-2.5 py-1 text-xs text-white">Foto ilustrasi</span> : <span /> }
          <Link href="#tentang" aria-label="Gulir ke tentang kami"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 text-text-inverse hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-300">
            <ArrowDown aria-hidden="true" className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
