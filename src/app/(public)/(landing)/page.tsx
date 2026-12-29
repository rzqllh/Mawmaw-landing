import { editorialCopy } from "@/data/editorial-copy";
import { getSiteSettings } from "@/features/settings";
import { AboutSection, HeroSection } from "@/features/landing";
import { ContactSection } from "@/features/contact";
import { FeaturedArticlesSection } from "@/features/articles";
import { FeaturedProjectsSection } from "@/features/projects";
import { ServicesSection } from "@/features/services";

export default async function Home() {
  const settings = await getSiteSettings();
  return (
    <>
      <HeroSection settings={settings} />
      <ServicesSection settings={settings} />
      <AboutSection settings={settings} />
      <FeaturedProjectsSection settings={settings} />
      <FeaturedArticlesSection settings={settings} />
      <ContactSection
        title={editorialCopy("contactTitle", settings.contactTitle)}
        description={editorialCopy("contactDesc", settings.contactDesc)}
      />
    </>
  );
}
