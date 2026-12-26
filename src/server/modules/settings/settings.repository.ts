import { db, requireRow } from "@/server/db";
import { z } from "zod";
import type { settingsJsonSchema } from "./settings.schema";
import type { SettingsInput } from "./settings.schema";

export async function writeSettings(data: SettingsInput, socials: z.infer<typeof settingsJsonSchema>["socials"], heroStatCards: z.infer<typeof settingsJsonSchema>["heroStatCards"], aboutValues: z.infer<typeof settingsJsonSchema>["aboutValues"]) {
  await requireRow(db().orm.public.SiteSetting.where({ id: "global" }).updateFirst({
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
        heroStatCards: z.json().parse(JSON.parse(JSON.stringify(heroStatCards))),

        aboutLabel: data.aboutLabel,
        aboutTitle: data.aboutTitle,
        aboutDescription: data.aboutDescription,
        aboutImageSrc: data.aboutImageSrc,
        aboutImageAlt: data.aboutImageAlt,
        aboutBadgeTitle: data.aboutBadgeTitle || null,
        aboutBadgeDesc: data.aboutBadgeDesc || null,
        aboutValues: z.json().parse(JSON.parse(JSON.stringify(aboutValues))),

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
    }));
}
