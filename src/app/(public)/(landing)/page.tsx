import Link from "next/link";
import { Copy } from "@/components/layout/language";
import { Furniture } from "@/components/layout/furniture";
import { editorialCopy } from "@/data/editorial-copy";
import { getSiteSettings } from "@/features/settings";
import { AboutSection, HeroSection } from "@/features/landing";
import { FeaturedArticlesSection } from "@/features/articles";
import {
  FeaturedProjectsSection,
  getProjectsSection,
} from "@/features/projects";
import { ServicesSection } from "@/features/services";

export default async function Home() {
  const [settings, catalog] = await Promise.all([
    getSiteSettings(),
    getProjectsSection(),
  ]);
  return (
    <>
      <HeroSection
        settings={settings}
        projects={catalog.status === "ready" ? catalog.data : []}
      />
      <FeaturedProjectsSection settings={settings} result={catalog} />
      <Furniture />
      <ServicesSection settings={settings} compact />
      <AboutSection settings={settings} compact />
      <FeaturedArticlesSection settings={settings} />
      <section
        id="kontak"
        className="invitation"
        aria-labelledby="invitation-title"
      >
        <div className="section-container">
          <div>
            <h2 className="studio-title" id="invitation-title">
              <Copy>
                {editorialCopy("contactTitle", settings.contactTitle)}
              </Copy>
            </h2>
            <p>
              <Copy>{editorialCopy("contactDesc", settings.contactDesc)}</Copy>
            </p>
          </div>
          <div className="action-pair">
            <Link href="/consultation" className="studio-action">
              <Copy>Mulai konsultasi</Copy>
            </Link>
            <Link href="/contact" className="studio-inline">
              <Copy>Kirim pesan singkat</Copy>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
