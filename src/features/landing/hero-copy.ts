import type { SiteSetting } from "@/shared/db-types";
import type { Project } from "@/data/public-content";

type HeroSettings = Pick<SiteSetting,
  "heroTitle" | "heroDescription" | "heroImageSrc" | "heroImageAlt" | "heroImageBlur"
>;

export const proposition = "Desain interior untuk hunian dan ruang usaha";

// Upgrade previous seed content at render time. Keep subsequent studio edits
// independent of the decision to replace a legacy illustration.
export function heroCopy(settings: HeroSettings) {
  const title = settings.heroTitle.trim();
  const description = settings.heroDescription.trim();
  const legacyTitle = [
    "Ruang yang hangat, elegan, dan dirancang untuk kehidupan Anda.",
    "Ruang yang mengerti cara Anda hidup.",
    "Ruang yang mengerti cara Anda hidup",
  ].includes(title);
  const legacyDescription = [
    "Desain interior yang personal, fungsional, dan mencerminkan siapa Anda.",
    "Desain interior yang personal dan fungsional.",
    "Mawmaw Interior membantu menciptakan ruang yang personal, fungsional, dan indah—untuk rumah maupun tempat usaha yang merefleksikan siapa Anda.",
  ].includes(description);
  const src = settings.heroImageSrc?.trim();
  const defaultLocalPhoto = src === "/images/portfolio/kitchen.webp" &&
    (!settings.heroImageAlt || settings.heroImageAlt === "Foto ilustrasi dapur dengan kabinet kayu dan meja pulau.");
  const legacyPhoto = !src || defaultLocalPhoto ||
    src.startsWith("https://mowilex.com/wp-content/uploads/2025/08/Mengenal-Desain-") ||
    src.startsWith("https://images.unsplash.com/photo-1618220179428-22790b461013");
  return {
    title: !title || legacyTitle ? proposition : title,
    description: !description || legacyDescription
      ? "Kami merancang tata letak, furnitur, dan pilihan material sesuai kegiatan Anda sehari-hari."
      : description,
    customImage: !legacyPhoto,
    image: legacyPhoto ? {
      src: "/images/portfolio/kitchen.webp",
      alt: "Dapur dengan kabinet kayu dan meja pulau di samping ruang duduk.",
      blurDataURL: undefined,
    } : { src, alt: settings.heroImageAlt, blurDataURL: settings.heroImageBlur || undefined },
  };
}

/** Receives the existing public catalog only; never introduces draft records. */
export function selectHeroProject(projects: Project[]) {
  const concepts = projects.filter((project) => project.coverImage.portfolioConcept);
  return concepts.find((project) => project.featured) ?? concepts[0];
}