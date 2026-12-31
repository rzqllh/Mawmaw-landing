import {
  articles,
  services,
  type Article,
  type ImageAsset,
  type Service,
} from "@/data/public-content";
import credits from "./photo-credits.json";

function illustration(id: keyof typeof credits, alt: string): ImageAsset {
  const { width, height, url, author } = credits[id];
  return {
    src: "/images/showroom/" + id + ".webp",
    alt,
    width,
    height,
    attribution: {
      photographer: author,
      source: "Unsplash",
      sourceUrl: url,
      illustrative: true,
    },
  };
}

const covers: Record<string, ImageAsset> = {
  "ruang-tamu-hangat": illustration(
    "lounge",
    "Sofa dan lampu baca di dekat jendela",
  ),
  "tren-warna-interior": illustration(
    "palette",
    "Kayu muda dan kain krem dengan aksen warna tanah",
  ),
  "pencahayaan-suasana": illustration(
    "lighting",
    "Cahaya lampu di sepanjang panel dinding dapur",
  ),
  "apartemen-kecil": illustration(
    "apartment",
    "Meja kerja di bawah tempat tidur loteng",
  ),
  "ruang-komersial-berkarakter": illustration(
    "cafe",
    "Meja pengunjung di samping konter kafe",
  ),
  "memulai-proyek-interior": illustration(
    "plan",
    "Denah dan ukuran ruang di meja kerja",
  ),
};

// Scope the edits to the built-in examples. An edited article keeps its own text.
export function presentArticle(article: Article): Article {
  const seed = articles.find((a) => a.slug === article.slug);
  if (!seed || article.title !== seed.title) return article;
  const view = { ...article };
  if (article.coverImage.src === seed.coverImage.src && covers[article.slug])
    view.coverImage = covers[article.slug];
  if (
    article.excerpt !== seed.excerpt ||
    article.content.join("\n\n") !== seed.content.join("\n\n")
  )
    return view;
  if (article.slug === "apartemen-kecil") view.title = "Menata apartemen kecil";
  if (article.slug === "ruang-tamu-hangat") {
    view.title = "5 cara menata ruang tamu yang hangat";
    view.excerpt =
      "Mulai dari letak kursi hingga lampu yang Anda nyalakan saat senja.";
    view.content = [
      "1. **Dekatkan tempat duduk.** Coba duduk berhadapan. Geser kursi sampai Anda bisa mengobrol tanpa meninggikan suara.",
      "2. **Buka jalur ke pintu.** Berjalanlah dari pintu ke sofa sambil membawa nampan. Geser meja jika Anda harus memiringkan badan.",
      "3. **Pilih satu warna dasar.** Cocokkan contoh kain dengan dinding pada pagi dan sore hari sebelum menentukan warna sofa.",
      "4. **Padukan tekstur.** Coba letakkan bantal tenun pada sofa polos atau karpet lembut di bawah meja kayu.",
      "5. **Tambahkan lampu baca.** Letakkan di samping kursi. Saat malam, periksa apakah cahayanya cukup untuk membaca tanpa menyilaukan orang di seberang.",
    ];
  }
  return view;
}

const servicePhotos: Record<string, ImageAsset> = {
  "desain-interior": illustration(
    "layout",
    "Area duduk dan dapur dalam satu ruang",
  ),
  "styling-ruang": illustration(
    "styling",
    "Lampu dan buku di atas kabinet kayu",
  ),
  "konsultasi-desain": illustration(
    "samples",
    "Membandingkan contoh warna dan kain",
  ),
};

export function presentService(
  service: Service,
  example?: ImageAsset,
): Service {
  const seed = services.find((s) => s.title === service.title);
  if (!seed || service.image?.src !== seed.image?.src) return service;
  return {
    ...service,
    image: seed.id === "visualisasi-3d" ? example : servicePhotos[seed.id],
  };
}

export function serviceKey(service: Service) {
  return services.find((s) => s.title === service.title)?.id;
}
