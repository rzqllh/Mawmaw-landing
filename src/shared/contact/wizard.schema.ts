import { z } from "zod";

export const step1Schema = z.object({
  services: z.array(z.enum(["interior-design", "custom-furniture", "visualization-3d", "keduanya", "belum-yakin"]))
    .min(1, "Pilih setidaknya satu layanan")
    .refine((services) => new Set(services).size === services.length && (!(services.includes("keduanya") || services.includes("belum-yakin")) || services.length === 1), "Pilihan layanan tidak valid"),
});

export const step2Schema = z.object({
  spaceType: z.enum(["rumah", "apartemen", "kantor", "kafe-retail", "fasilitas-publik", "properti-lain"], { message: "Pilih tipe ruangan" }),
  spaceSize: z.enum(["<50", "50-100", "100-200", ">200", "area-belum-tahu"], { message: "Pilih estimasi luas ruangan" }),
});

export const step3Schema = z.object({
  stylePreference: z.enum(["modern", "japandi", "klasik", "industrial", "kontemporer", "gaya-belum-tahu"], { message: "Pilih style preferensi" }),
});

export const step4Schema = z.object({
  budgetRange: z.enum(["<100jt", "100-300jt", "300-500jt", ">500jt", "anggaran-belum-tahu"], { message: "Pilih estimasi budget" }),
});

export const step5Schema = z.object({
  timeline: z.enum(["asap", "1-3bulan", "3-6bulan", "masih-planning"], { message: "Pilih target timeline" }),
});

export const step6Schema = z.object({
  location: z.enum(["jakarta", "bogor", "depok", "tangerang", "bekasi", "lainnya"], { message: "Pilih lokasi proyek" }),
  locationDetail: z.string().trim().max(100).optional(),
});

export const step7Schema = z.object({
  name: z.string().trim().min(2, "Nama terlalu pendek").max(100),
  phone: z.string().trim().transform(phone => phone.replace(/[ -]/g, "")).refine((phone) => /^(?:\+?628|08)\d{7,12}$/.test(phone), "Format nomor handphone tidak valid"),
  email: z.string().trim().pipe(z.union([z.email("Format email tidak valid"), z.literal("")])).optional(),
  notes: z.string().trim().max(500, "Catatan terlalu panjang").optional(),
});

export const contactFormSchema = z.object({
  ...step1Schema.shape,
  ...step2Schema.shape,
  ...step3Schema.shape,
  ...step4Schema.shape,
  ...step5Schema.shape,
  ...step6Schema.shape,
  ...step7Schema.shape,
}).refine(value => value.location !== "lainnya" || Boolean(value.locationDetail?.trim()), {path:["locationDetail"],message:"Masukkan kota atau area proyek."});

export type ContactFormData = z.infer<typeof contactFormSchema>;
