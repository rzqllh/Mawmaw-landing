import { Copy, LanguageProvider } from "@/components/layout/language";
import { ownerDraftEnabled } from "@/server/modules/draft";
import { getSiteSettings } from "@/features/settings";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { siteConfig } from "@/data/public-content";
import { serializeJsonLd } from "@/lib/seo";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [settings, preview] = await Promise.all([getSiteSettings(), ownerDraftEnabled()]);
  const links = [
    { label: "Proyek", href: "/projects" },
    { label: "Furnitur", href: "/products" },
    { label: "Layanan", href: "/services" },
    { label: "Tentang", href: "/about" },
    { label: "Artikel", href: "/articles" },
    { label: "Kontak", href: "/contact" },
    { label: "Mulai konsultasi", href: "/consultation" },
  ];
  const name = settings.siteName || siteConfig.name;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": siteConfig.url + "/#business",
    name,
    description: settings.siteDescription,
    url: siteConfig.url,
    logo: siteConfig.url + "/brand/mawmaw-icon.png",
  };

  return (
    <LanguageProvider><div className="public-site">
      <script id="mawmaw-structured-data" type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }} />
      <a href="#main-content" className="skip-content"><Copy>Langsung ke konten</Copy></a>
      {preview && (
        <div className="bg-gold-200 px-4 py-3 text-center text-sm font-semibold text-forest-900">
          <Copy>Pratinjau draf</Copy> <a href="/api/disable-draft" className="ml-2 underline"><Copy>Keluar</Copy></a>
        </div>
      )}
      <SiteHeader name={name} links={links} />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <SiteFooter name={name} links={links} headline={settings.footerHeadline} summary={settings.footerSummary} copyright={settings.copyright} />
    </div></LanguageProvider>
  );
}
