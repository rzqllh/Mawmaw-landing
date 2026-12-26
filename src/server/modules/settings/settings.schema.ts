import { z } from "zod";
import {isSupportedImageUrl,isWebUrl} from "../../../shared/content/media-url.ts";
import {normalizeStudioPhone} from "../../../lib/whatsapp.ts";
export const settingsSchema = z.object({
  // SEO & General
  siteName: z.string().min(1, "Nama situs wajib diisi"),
  siteDescription: z.string().min(1, "Deskripsi wajib diisi"),
  email: z.string().email("Format email tidak valid"),
  phone: z.string().trim().refine(value => value === "" || normalizeStudioPhone(value) !== null, "Masukkan nomor kontak yang valid atau kosongkan."),
  address: z.string(),

  // JSONs (we accept strings from the form and parse them, or just objects if we handle it cleanly)
  socialsJson: z.string(), // We'll parse this on server

  // Hero
  heroTitle: z.string().min(1, "Hero title wajib diisi"),
  heroDescription: z.string().min(1, "Hero deskripsi wajib diisi"),
  heroImageSrc: z.string().trim().refine(isSupportedImageUrl,"Sumber gambar tidak didukung."),
  heroImageAlt: z.string(),
  heroStatCardsJson: z.string(),

  // About
  aboutLabel: z.string(),
  aboutTitle: z.string().min(1, "About title wajib diisi"),
  aboutDescription: z.string().min(1, "About deskripsi wajib diisi"),
  aboutImageSrc: z.string().trim().refine(isSupportedImageUrl,"Sumber gambar tidak didukung."),
  aboutImageAlt: z.string(),
  aboutBadgeTitle: z.string().optional().nullable(),
  aboutBadgeDesc: z.string().optional().nullable(),
  aboutValuesJson: z.string(),

  // Sections
  servicesLabel: z.string(),
  servicesTitle: z.string(),
  servicesDesc: z.string(),
  projectsLabel: z.string(),
  projectsTitle: z.string(),
  projectsDesc: z.string(),
  articlesLabel: z.string(),
  articlesTitle: z.string(),
  articlesDesc: z.string(),

  // Footer & Contact
  contactTitle: z.string(),
  contactDesc: z.string(),
  footerHeadline: z.string(),
  footerSummary: z.string(),
  copyright: z.string(),
});


export const settingsJsonSchema = z.object({
  socials: z.record(z.string(), z.string().trim().refine(isWebUrl,"URL media sosial tidak valid.")),
  heroStatCards: z.array(z.object({label:z.string(),value:z.string(),description:z.string().optional(),icon:z.string().optional()}).passthrough()),
  aboutValues: z.array(z.object({title:z.string(),description:z.string(),icon:z.string().optional()}).passthrough()),
});
export type SettingsInput = z.infer<typeof settingsSchema>;
