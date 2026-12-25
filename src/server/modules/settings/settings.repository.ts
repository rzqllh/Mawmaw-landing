import { db } from "@/server/db";
import type { Prisma } from "@prisma/client";
import type { SettingsInput } from "./settings.schema";

export async function writeSettings(data: SettingsInput, socials: Prisma.InputJsonObject, heroStatCards: Prisma.InputJsonArray, aboutValues: Prisma.InputJsonArray) {
  await db.siteSetting.update({
      where: { id: "global" },
      data: {
        siteName: data.siteName,
        siteDescription: data.siteDescription,
        email: data.email,
        phone: data.phone,
        address: data.address,
        socials: socials,

        heroTitle: data.heroTitle,
        heroDescription: data.heroDescription,
        heroImageSrc: data.heroImageSrc,
        heroImageAlt: data.heroImageAlt,
        heroStatCards: heroStatCards,

        aboutLabel: data.aboutLabel,
        aboutTitle: data.aboutTitle,
        aboutDescription: data.aboutDescription,
        aboutImageSrc: data.aboutImageSrc,
        aboutImageAlt: data.aboutImageAlt,
        aboutBadgeTitle: data.aboutBadgeTitle || null,
        aboutBadgeDesc: data.aboutBadgeDesc || null,
        aboutValues: aboutValues,

        servicesLabel: data.servicesLabel,
        servicesTitle: data.servicesTitle,
        servicesDesc: data.servicesDesc,
        projectsLabel: data.projectsLabel,
        projectsTitle: data.projectsTitle,
        projectsDesc: data.projectsDesc,
        articlesLabel: data.articlesLabel,
        articlesTitle: data.articlesTitle,
        articlesDesc: data.articlesDesc,

        contactTitle: data.contactTitle,
        contactDesc: data.contactDesc,
        footerHeadline: data.footerHeadline,
        footerSummary: data.footerSummary,
        copyright: data.copyright,
      },
    });
}
