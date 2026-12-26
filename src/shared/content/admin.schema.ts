import { z } from "zod";
import {isSupportedImageUrl} from "./media-url.ts";
const imageUrl = z.string().trim().min(1,"URL gambar wajib diisi").refine(isSupportedImageUrl,"Sumber gambar tidak didukung.");

export const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const articleSchema = z.object({
  title: z.string().trim().min(1, "Judul artikel wajib diisi").max(200, "Judul maksimal 200 karakter"),
  slug: z
    .string()
    .trim()
    .min(1, "Slug wajib diisi")
    .max(120, "Slug maksimal 120 karakter")
    .regex(slugRegex, "Format slug harus berupa huruf kecil, angka, dan tanda hubung (contoh: ruang-tamu-modern)"),
  category: z.string().trim().min(1, "Kategori wajib diisi").max(80),
  excerpt: z.string().trim().min(1, "Ringkasan wajib diisi").max(500),
  coverSrc: imageUrl,
  coverAlt: z.string().trim().min(1, "Deskripsi gambar cover (alt) wajib diisi").max(200),
  coverBlur: z.string().trim().optional().nullable(),
  featured: z.boolean().default(false),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
  publishedAt: z.date().default(() => new Date()),
  content: z.array(z.string()).min(1, "Konten artikel tidak boleh kosong"),
});

export type ArticleInput = z.infer<typeof articleSchema>;

export const photoAttributionSchema = z.object({
  source:z.literal("Unsplash"), photographer:z.string().trim().min(1).max(120),
  sourceUrl:z.url().refine(value=>{const url=new URL(value);return url.protocol==="https:"&&url.hostname==="unsplash.com"&&!url.username&&!url.password&&!url.port&&url.pathname.startsWith("/photos/")}),
  illustrative:z.literal(true),
});

export const projectSchema = z.object({
  title: z.string().trim().min(1, "Judul proyek wajib diisi").max(200, "Judul maksimal 200 karakter"),
  slug: z
    .string()
    .trim()
    .min(1, "Slug wajib diisi")
    .max(120, "Slug maksimal 120 karakter")
    .regex(slugRegex, "Format slug harus berupa huruf kecil, angka, dan tanda hubung (contoh: serenity-residence)"),
  category: z.string().trim().min(1, "Kategori wajib diisi").max(80),
  location: z.string().trim().max(120),
  year: z.string().trim().max(20),
  excerpt: z.string().trim().min(1, "Ringkasan wajib diisi").max(500),
  description: z.string().trim().min(1, "Deskripsi lengkap wajib diisi"),
  coverSrc: imageUrl,
  coverAlt: z.string().trim().min(1, "Deskripsi gambar cover (alt) wajib diisi").max(200),
  coverBlur: z.string().trim().optional().nullable(),
  featured: z.boolean().default(false),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
  gallery: z.array(z.object({
    src: imageUrl, alt: z.string(), width: z.number().positive().optional(),
    height: z.number().positive().optional(), blur: z.string().optional(), blurDataURL: z.string().optional(),
    attribution:photoAttributionSchema.optional(), portfolioConcept:z.literal(true).optional(),
  }).passthrough()).default([]),
  scope: z.array(z.string()).default([]),
});

export type ProjectInput = z.infer<typeof projectSchema>;
export const projectUpdateSchema=projectSchema.omit({scope:true});
export type ProjectUpdateInput=z.infer<typeof projectUpdateSchema>;

export const serviceSchema = z.object({
  title: z.string().trim().min(1, "Judul layanan wajib diisi").max(120, "Judul maksimal 120 karakter"),
  slug: z
    .string()
    .trim()
    .min(1, "Slug wajib diisi")
    .max(120, "Slug maksimal 120 karakter")
    .regex(slugRegex, "Format slug harus berupa huruf kecil, angka, dan tanda hubung (contoh: desain-interior)"),
  description: z.string().trim().min(1, "Deskripsi layanan wajib diisi"),
  icon: z.string().trim().min(1, "Icon layanan wajib diisi").max(60),
  imageSrc: z.union([imageUrl,z.literal("")]).optional().nullable(),
  imageAlt: z.string().trim().optional().nullable(),
  sortOrder: z.number().int().default(0),
});

export type ServiceInput = z.infer<typeof serviceSchema>;
