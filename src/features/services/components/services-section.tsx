import { editorialCopy } from "@/data/editorial-copy";
import type { SiteSetting } from "@/shared/db-types";
import Link from "next/link";
import { CatalogUnavailable } from "@/components/feedback/catalog-unavailable";
import { getServicesSectionData } from "../api/services-queries";
import { InteractiveServices } from "./interactive-services";

export async function ServicesSection({ settings }: { settings: SiteSetting }) {
  const result = await getServicesSectionData();
  const services = result.status === "ready" ? result.data : [];
  return (
    <section id="layanan" className="studio-band studio-dark" aria-labelledby="services-title">
      <div className="section-container">
        <h2 id="services-title" tabIndex={-1} className="studio-title mb-6 md:mb-9">{editorialCopy("servicesTitle", settings.servicesTitle)}</h2>
        {editorialCopy("servicesDesc", settings.servicesDesc) && <p className="mb-6 max-w-[60ch] leading-relaxed text-white/85">{editorialCopy("servicesDesc", settings.servicesDesc)}</p>}
        {services.length ? (
          <>
            <InteractiveServices services={services} />
            <noscript>
              <dl>{services.map(service => (
                <div className="mb-5" key={service.id}>
                  <dt className="font-bold">{service.title}</dt><dd>{service.description}</dd>
                </div>
              ))}</dl>
            </noscript>
          </>
        ) : result.status === "unavailable" ? (
          <CatalogUnavailable label="Layanan" />
        ) : (
          <p>Daftar layanan sedang disiapkan. <Link className="underline" href="/#kontak">Diskusikan kebutuhan ruang</Link></p>
        )}
      </div>
    </section>
  );
}
