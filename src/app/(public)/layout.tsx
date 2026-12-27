import { ownerDraftEnabled } from "@/server/modules/draft";
import { getProjectsSection } from "@/features/projects";
import { getSiteSettings } from "@/features/settings";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { navItems, siteConfig } from "@/data/public-content";
import { resolveInPageHref } from "@/lib/navigation";
import { serializeJsonLd } from "@/lib/seo";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [settings, projects, preview] = await Promise.all([getSiteSettings(), getProjectsSection(), ownerDraftEnabled()]);
  const hasProjects = projects.status === "ready" && projects.data.length > 0;
  const links = navItems
    .map(item => ({ ...item, href: item.href === "#proyek" && !hasProjects ? "/projects" : resolveInPageHref(item.href) }));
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
    <div className="public-site">
      <script id="mawmaw-structured-data" type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }} />
      <a href="#main-content" className="skip-content">Langsung ke konten</a>
      {preview && (
        <div className="bg-gold-200 px-4 py-3 text-center text-sm font-semibold text-forest-900">
          Pratinjau draf <a href="/api/disable-draft" className="ml-2 underline">Keluar</a>
        </div>
      )}
      <SiteHeader name={name} links={links} />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <SiteFooter name={name} links={links} headline={settings.footerHeadline} summary={settings.footerSummary} copyright={settings.copyright} />
    </div>
  );
}
