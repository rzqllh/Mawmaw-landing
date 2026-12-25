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
      <div className="landing-page-shell">
        <HeroSection settings={settings} />
        <AboutSection />
        <ServicesSection />
        <FeaturedProjectsSection />
        <FeaturedArticlesSection />
      </div>
      <ContactSection settings={settings} />
    </>
  );
}
