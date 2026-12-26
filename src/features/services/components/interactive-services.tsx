"use client";

import { useState } from "react";
import Image from "next/image";
import { CaretDown } from "@phosphor-icons/react";
import { Reveal } from "@/components/motion/reveal";
import { IconGlyph } from "@/lib/icons";
import type { Service } from "@/data/public-content";

interface SiteSettings {
  servicesLabel: string;
  servicesTitle: string;
  servicesDesc: string;
}

export function InteractiveServices({ services, settings }: { services: Service[]; settings: SiteSettings }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeService = activeIndex < 0 ? undefined : (services[activeIndex] ?? services[0]);
  const visibleService = activeService ?? services[0];

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
      <Reveal className="relative hidden aspect-[4/5] w-full overflow-hidden rounded-xl bg-forest-100 lg:block">
        {visibleService?.image ? (
          <Image
            key={visibleService.id}
            src={visibleService.image.src}
            alt={visibleService.image.alt || visibleService.title}
            fill
            sizes="(min-width:1024px) 50vw, 100vw"
            className="object-cover editorial-image-enter"
          />
        ) : visibleService ? (
          <div key={visibleService.id} className="editorial-image-enter absolute inset-0 flex items-center justify-center text-forest-700">
            <IconGlyph name={visibleService.icon} aria-hidden className="size-16" weight="regular" />
          </div>
        ) : null}
      </Reveal>
      <div className="min-w-0">
        <p className="section-eyebrow">{settings.servicesLabel || "Layanan kami"}</p>
        <h2 className="heading-section mt-3 text-forest-900">{settings.servicesTitle}</h2>
        <p className="mb-6 mt-4 max-w-xl text-base leading-relaxed text-text-secondary">{settings.servicesDesc}</p>
        <ul className="divide-y divide-forest-900/15 border-y border-forest-900/15">
          {services.map((service,index) => {
            const active = activeService?.id === service.id;
            const panelId = `service-panel-${service.id}`;
            const buttonId = `service-disclosure-${service.id}`;
            return (
              <li key={service.id}>
                <h3>
                  <button id={buttonId} type="button" aria-expanded={active} aria-controls={panelId}
                    onClick={() => setActiveIndex(active ? -1 : index)}
                    className="group flex min-h-12 w-full items-center justify-between gap-4 py-3 text-left text-forest-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-700">
                    <span className="flex min-w-0 items-center gap-3">
                      <IconGlyph name={service.icon} aria-hidden className="size-5 shrink-0 text-forest-700" weight="regular" />
                      <span className="break-words font-serif text-xl font-semibold">{service.title}</span>
                    </span>
                    <CaretDown aria-hidden="true" className={`size-4 shrink-0 text-forest-700 transition-transform duration-200 ${active ? "rotate-180" : ""}`} />
                  </button>
                </h3>
                <div id={panelId} role="region" aria-labelledby={buttonId} aria-hidden={!active} inert={!active} className="service-disclosure" data-expanded={active}>
                  <div className="min-h-0 overflow-hidden">
                  {service.image ? (
                    <div className="relative mb-3 aspect-[4/3] overflow-hidden rounded-md bg-forest-100 lg:hidden">
                      <Image src={service.image.src} alt={service.image.alt || service.title} fill sizes="100vw" className="object-cover" />
                    </div>
                  ) : null}
                  <p className="pb-5 text-sm leading-relaxed text-text-secondary sm:text-base">{service.description || settings.servicesDesc}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
