import { revalidatePath, updateTag } from "next/cache";
import { currentAdmin } from "@/server/modules/auth";
import { settingsSchema } from "./settings.schema";
import { saveSettings } from "./settings.service";
export async function updateSiteSettings(formData: FormData) {
  const user = await currentAdmin();
  if (!user) return {error:"Unauthorized"};
  if (!(formData instanceof FormData)) return {error:"Data tidak valid"};

  const data = {
    siteName: formData.get("siteName") as string,
    siteDescription: formData.get("siteDescription") as string,
    email: formData.get("email") as string,
    phone: formData.get("phone") as string,
    address: formData.get("address") as string,
    socialsJson: formData.get("socialsJson") as string,

    heroTitle: formData.get("heroTitle") as string,
    heroDescription: formData.get("heroDescription") as string,
    heroImageSrc: formData.get("heroImageSrc") as string,
    heroImageAlt: formData.get("heroImageAlt") as string,
    heroStatCardsJson: formData.get("heroStatCardsJson") as string,

    aboutLabel: formData.get("aboutLabel") as string,
    aboutTitle: formData.get("aboutTitle") as string,
    aboutDescription: formData.get("aboutDescription") as string,
    aboutImageSrc: formData.get("aboutImageSrc") as string,
    aboutImageAlt: formData.get("aboutImageAlt") as string,
    aboutBadgeTitle: formData.get("aboutBadgeTitle") as string,
    aboutBadgeDesc: formData.get("aboutBadgeDesc") as string,
    aboutValuesJson: formData.get("aboutValuesJson") as string,

    servicesLabel: formData.get("servicesLabel") as string,
    servicesTitle: formData.get("servicesTitle") as string,
    servicesDesc: formData.get("servicesDesc") as string,
    projectsLabel: formData.get("projectsLabel") as string,
    projectsTitle: formData.get("projectsTitle") as string,
    projectsDesc: formData.get("projectsDesc") as string,
    articlesLabel: formData.get("articlesLabel") as string,
    articlesTitle: formData.get("articlesTitle") as string,
    articlesDesc: formData.get("articlesDesc") as string,

    contactTitle: formData.get("contactTitle") as string,
    contactDesc: formData.get("contactDesc") as string,
    footerHeadline: formData.get("footerHeadline") as string,
    footerSummary: formData.get("footerSummary") as string,
    copyright: formData.get("copyright") as string,
  };

  const parsed = settingsSchema.safeParse(data);

  if (!parsed.success) {
    return { error: "Data tidak valid", details: parsed.error.flatten() };
  }

  try {
    await saveSettings(parsed.data);

    updateTag("site-settings");
    revalidatePath("/", "layout");
    return { success: true };
  } catch (error: unknown) {
    console.error("Settings Update Error:", error);
    return { error: "Gagal menyimpan pengaturan. Silakan periksa format data dan coba lagi." };
  }
}
