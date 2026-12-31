import { getSiteSettings } from "@/features/settings";
import { AboutSection } from "@/features/landing";
import { getProjectsSection } from "@/features/projects";

export const metadata = {
  title: "Tentang Mawmaw",
  description:
    "Kami membantu Anda menata ruang dan memilih furnitur sesuai ukuran, dari sketsa pertama hingga pengerjaan interior.",
};

export default async function AboutPage() {
  const [settings, projects] = await Promise.all([
    getSiteSettings(),
    getProjectsSection(),
  ]);
  const example =
    projects.status === "ready"
      ? projects.data.find(
          (p) =>
            p.coverImage.portfolioConcept &&
            p.slug === "modern-scandinavian-kitchen-set",
        )
      : undefined;
  return <AboutSection settings={settings} example={example} />;
}
