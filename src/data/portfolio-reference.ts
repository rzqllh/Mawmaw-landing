import { projectSchema } from "../shared/content/admin.schema.ts";
import { illustrationCredit } from "../shared/content/media-url.ts";

const concepts = [
  {
    slug: "modern-industrial-office", title: "Modern Industrial Office",
    category: "Komersial", location: "", featured: true,
    excerpt: "Konsep kantor dengan area manajer, rapat, penyimpanan dan area merokok.",
    description: "Konsep desain kantor modern industrial yang memadukan bata ekspos, beton, lantai parket dan panel kayu. Pencahayaan alami dan tanaman melengkapi tata ruang dengan pertimbangan perawatan material.",
    scope: ["Ruang manajer", "Ruang rapat", "Penyimpanan", "Area merokok"],
    image: "office", coverAlt: "Ruang kantor bergaya industrial",
  },
  {
    slug: "modern-scandinavian-kitchen-set", title: "Modern Scandinavian Kitchen Set",
    category: "Hunian", location: "", featured: true,
    excerpt: "Konsep dapur dengan kitchen island, kabinet dan ruang penyimpanan.",
    description: "Konsep kitchen set modern Scandinavian dengan kabinet, kitchen island, bar stool dan backsplash. Tekstur kayu dan material seperti granit serta HPL dipertimbangkan pada rancangan.",
    scope: ["Kitchen island", "Kabinet", "Backsplash"],
    image: "kitchen", coverAlt: "Dapur dengan kabinet kayu dan kitchen island",
  },
  {
    slug: "natural-industrial-bedroom", title: "Natural Industrial Bedroom",
    category: "Hunian", location: "", featured: false,
    excerpt: "Konsep kamar tidur dengan nuansa alami dan penyimpanan sederhana.",
    description: "Konsep kamar tidur industrial dengan aksen daun hijau, panel kayu, parket, ranjang, rak dan cermin. Pilihan material sederhana mempertimbangkan suasana ruang dan anggaran.",
    scope: ["Kamar tidur", "Panel kayu", "Penyimpanan"],
    image: "bedroom", coverAlt: "Kamar tidur bernuansa kayu dan tanaman",
  },
  {
    slug: "space-center", title: "Space Center",
    category: "Fasilitas publik", location: "", featured: false,
    excerpt: "Konsep ruang edukasi dan rekreasi bertema sains serta teknologi antariksa.",
    description: "Rancangan fasilitas edukasi yang mencakup lobi, restoran, ruang tunggu, teater bintang dan pameran astronomi. Tata ruang mempertimbangkan model pameran, media proyektor serta kebutuhan pengunjung.",
    scope: ["Lobi", "Restoran", "Ruang tunggu", "Teater bintang", "Pameran astronomi"],
    image: "space", coverAlt: "Ilustrasi pameran antariksa",
  },
  {
    slug: "klinik-kelapa-dua", title: "Klinik Kelapa Dua",
    category: "Fasilitas publik", location: "", featured: false,
    excerpt: "Konsep ruang klinik untuk area layanan dan penerimaan pengunjung.",
    description: "Rancangan interior dengan ruang pijat, ruang dokter, apotek dan lobi. Setiap ruang ditata menurut kegiatan pengguna dan kebutuhan furnitur.",
    scope: ["Ruang pijat", "Ruang dokter", "Apotek", "Lobi"],
    image: "clinic", coverAlt: "Ilustrasi ruang tunggu klinik",
  },
  {
    slug: "rumah-jagakarsa", title: "Rumah Jagakarsa",
    category: "Hunian", location: "Jakarta Selatan", featured: true,
    excerpt: "Konsep ruang keluarga, foyer dan dapur pada hunian.",
    description: "Rancangan interior hunian di Jagakarsa yang mencakup ruang keluarga, foyer, dan dapur dengan perhatian pada penataan furnitur serta hubungan antarruang.",
    scope: ["Ruang keluarga", "Foyer", "Dapur"],
    image: "living", coverAlt: "Ilustrasi ruang keluarga modern",
  },
];

export const referenceProjects = concepts.map(({image, ...concept}) => {
  const src = `/images/portfolio/${image}.webp`;
  const portrait = image === "clinic" || image === "space";
  return projectSchema.parse({
    ...concept,
    year: "",
    featured: false,
    coverSrc: src,
    coverBlur: null,
    status: "DRAFT",
    gallery: [{
      src, alt: concept.coverAlt,
      width: portrait ? 1050 : 1400,
      height: portrait ? 1400 : 933,
      attribution: illustrationCredit({ src }),
      portfolioConcept: true,
    }],
  });
});

export const designerProfile = {
  name: "Aisyah",
  role: "Desainer interior",
  education: "Desain Interior, Telkom University",
  educationPeriod: "2017–2021",
  experience: [
    {period: "Jul–Sep 2022", title: "Rumakita", detail: "Gambar kerja 2D, desain 3D, dan pemantauan lapangan."},
    {period: "Des 2021–Feb 2022", title: "Desainer interior lepas", detail: "Pengembangan konsep dan rancangan interior."},
  ],
} as const;
