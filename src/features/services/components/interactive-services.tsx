"use client";

import { useState } from "react";
import Image from "next/image";
import { Plus } from "@phosphor-icons/react/dist/ssr";
import { PhotoCredit } from "@/components/ui/photo-credit";
import type { Service } from "@/data/public-content";

function ServicePhoto({ service, desktop }: { service: Service; desktop?: boolean }) {
  if (!service.image) return null;
  return (
    <figure className={desktop ? "service-visual hidden lg:block" : "service-visual lg:hidden"}>
      <div className="studio-image">
        <Image key={service.id} src={service.image.src} alt={service.image.alt || service.title} fill
          sizes={desktop ? "(min-width:1376px) 630px, (min-width:1024px) 46vw, 1px" : "(min-width:1024px) 1px, 90vw"}
          className="object-cover editorial-image-enter" />
      </div>
      <figcaption><PhotoCredit image={service.image} /></figcaption>
    </figure>
  );
}

export function InteractiveServices({ services }: { services: Service[] }) {
  const [index, setIndex] = useState(0);
  const selected = services[index];
  const visual = selected ?? services[0];
  return (
    <div className={visual.image ? "studio-services requires-js" : "requires-js"}>
      <ul>
        {services.map((service, i) => {
          const active = service.id === selected?.id;
          const panelId = "service-panel-" + service.id;
          const buttonId = "service-disclosure-" + service.id;
          return (
            <li key={service.id}>
              <h3>
                <button id={buttonId} type="button" aria-expanded={active} aria-controls={panelId}
                  onClick={() => setIndex(active ? -1 : i)} className="service-toggle">
                  <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <span>{service.title}</span>
                  <Plus aria-hidden size={20} />
                </button>
              </h3>
              <div id={panelId} role="region" aria-labelledby={buttonId} aria-hidden={!active}
                inert={!active} className="service-disclosure" data-expanded={active}>
                <div className="min-h-0 overflow-hidden">
                  <p className="service-description">{service.description}</p>
                  {active && <ServicePhoto service={service} />}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <ServicePhoto service={visual} desktop />
    </div>
  );
}
