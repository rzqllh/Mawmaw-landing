import { InteractiveServices } from "./interactive-services";
import { CatalogUnavailable } from "@/components/feedback/catalog-unavailable";
import { getServicesSectionData } from "../api/services-queries";
import { getSiteSettings } from "@/features/settings";

export async function ServicesSection() {
  const [result, settings] = await Promise.all([getServicesSectionData(), getSiteSettings()]);
  const services = result.status === "ready" ? result.data : [];
  return (
    <section id="layanan" className={`relative border-t border-forest-900/[0.08] bg-background-muted ${services.length ? "py-16 sm:py-20 md:py-24" : "py-9 sm:py-12"}`}>
      <div className="section-container relative z-10 w-full">
        {services.length ? (
          <InteractiveServices services={services} settings={settings} />
        ) : (
          <div className="max-w-3xl space-y-4">
            <p className="section-eyebrow">{settings.servicesLabel}</p>
            <h2 className="heading-section text-forest-900">{settings.servicesTitle}</h2>
            {result.status === "unavailable" ? <CatalogUnavailable label="Layanan" /> : <p className="text-text-secondary">Detail layanan sedang disiapkan. Hubungi kami untuk membahas kebutuhan ruang Anda.</p>}
          </div>
        )}
      </div>
    </section>
  );
}
