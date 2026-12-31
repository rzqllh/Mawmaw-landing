"use client";
import { Copy, LocalImage as Image } from "@/components/layout/language";

import { useState } from "react";

import { Plus } from "@phosphor-icons/react/dist/ssr";
import { MediaCaption } from "@/components/layout/public-media";
import type { Service } from "@/data/public-content";

function ServicePhoto({
  service,
  desktop,
}: {
  service: Service;
  desktop?: boolean;
}) {
  if (!service.image) return null;
  return (
    <figure
      className={
        desktop ? "service-visual hidden lg:block" : "service-visual lg:hidden"
      }
    >
      <div className="studio-image" data-service={service.title}>
        <Image
          key={service.id}
          src={service.image.src}
          alt={service.image.alt || service.title}
          fill
          sizes={
            desktop
              ? "(min-width:1376px) 630px, (min-width:1024px) 46vw, 1px"
              : "(min-width:1024px) 1px, 90vw"
          }
          className="object-cover editorial-image-enter"
        />
      </div>
      <figcaption>
        <MediaCaption image={service.image} />
        {service.image.portfolioConcept && " · Aisyah"}
      </figcaption>
    </figure>
  );
}

const advice: Record<string, string> = {
  "Desain Interior":
    "Tentukan posisi meja, bukaan pintu, dan jalur lewat sebelum memilih ukuran furnitur.",
  "Styling Ruang":
    "Padukan warna dinding, kain, dan pencahayaan dengan furnitur yang ingin Anda pertahankan.",
  "Konsultasi Desain":
    "Bawa satu kendala, misalnya ruang makan yang terlalu sempit saat kursi ditarik.",
  "Visualisasi 3D":
    "Lihat perbandingan warna, bahan, dan proporsi furnitur dalam gambar sebelum memutuskan.",
  Residential:
    "Atur ruang bersama dan area pribadi sesuai kegiatan anggota keluarga.",
  Commercial:
    "Rencanakan alur pengunjung, area kerja staf, dan penyimpanan di tempat usaha Anda.",
};
export function InteractiveServices({
  services,
}: {
  services: (Service & { key?: string })[];
}) {
  const [index, setIndex] = useState(0);
  const selected = services[index];
  const visual = selected ?? services[0];
  return (
    <div
      className={visual.image ? "studio-services requires-js" : "requires-js"}
    >
      <ul>
        {services.map((service, i) => {
          const active = service.id === selected?.id;
          const panelId = "service-panel-" + service.id;
          const buttonId = "service-disclosure-" + service.id;
          return (
            <li key={service.id}>
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={active}
                  aria-controls={panelId}
                  onClick={() => setIndex(active ? -1 : i)}
                  className="service-toggle"
                >
                  <span>
                    <Copy>
                      {service.title === "Residential"
                        ? "Interior hunian"
                        : service.title === "Commercial"
                          ? "Interior usaha"
                          : service.title}
                    </Copy>
                  </span>
                  <Plus aria-hidden size={20} />
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                aria-hidden={!active}
                inert={!active}
                className="service-disclosure"
                data-expanded={active}
              >
                <div className="min-h-0 overflow-hidden">
                  <p className="service-description">
                    <Copy>{service.description}</Copy>{" "}
                    <Copy>{advice[service.title]}</Copy>
                  </p>
                  {active && (
                    <>
                      <ServicePhoto service={service} />
                      <a
                        className="studio-inline mt-2"
                        href={
                          service.key
                            ? "/consultation?service=" + service.key
                            : "/consultation"
                        }
                      >
                        <Copy>Mulai konsultasi</Copy>
                      </a>
                    </>
                  )}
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
