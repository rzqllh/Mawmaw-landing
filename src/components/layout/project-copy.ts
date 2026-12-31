import type { Project } from "@/data/public-content";

const concepts: Record<
  string,
  { title: string; excerpt: string; description: string; location?: string }
> = {
  "rumah-jagakarsa": {
    title: "Hunian Hangat dengan Sentuhan Kayu",
    location: "Jagakarsa, Jakarta Selatan",
    excerpt:
      "Bangku di dekat pintu memberi tempat untuk melepas sepatu sebelum masuk ke ruang keluarga.",
    description:
      "Kayu menghubungkan area masuk, ruang keluarga, dan dapur. Di foyer, bangku mengikuti panjang dinding sehingga bagian tengah tetap terbuka. Di ruang keluarga, arah duduk dan letak kabinet TV menentukan jalur menuju dapur.",
  },
  "modern-industrial-office": {
    title: "Ruang Rapat dengan Dinding Hijau",
    excerpt:
      "Tanaman membingkai meja rapat di antara permukaan bata, beton, dan kayu.",
    description:
      "Area rapat dirancang untuk percakapan bersama. Ruang manajer dan tempat penyimpanan punya area sendiri. Panel kayu dan lantai parket memberi warna hangat pada permukaan beton dan bata ekspos.",
  },
  "modern-scandinavian-kitchen-set": {
    title: "Dapur Biru dengan Meja Sarapan",
    excerpt:
      "Satu sisi meja untuk menyiapkan makanan, sisi lainnya untuk duduk menemani.",
    description:
      "Kabinet biru menampung peralatan di sepanjang dinding. Meja di tengah dapur menambah bidang kerja sekaligus tempat sarapan. Kursi tinggi menghadap meja sehingga orang yang duduk bisa mengobrol dengan yang sedang memasak.",
  },
  "natural-industrial-bedroom": {
    title: "Kamar Tidur dengan Mural Dedaunan",
    excerpt:
      "Motif daun menaungi kepala ranjang. Rak kecil di sisinya menjaga buku tetap dalam jangkauan.",
    description:
      "Panel kayu dan parket mengimbangi warna hijau pada dinding. Lemari terbuka menempatkan pakaian di dekat meja kerja, sementara rak di sisi ranjang menampung barang yang biasa dipakai sebelum tidur.",
  },
  "space-center": {
    title: "Menjelajah Langit di Teater Bintang",
    excerpt:
      "Pengunjung bisa melihat model benda langit dari dekat lalu menyaksikan proyeksi di teater.",
    description:
      "Ukuran model menentukan ruang untuk berjalan di area pameran astronomi. Di teater bintang, posisi proyektor dan arah pandang menjadi pertimbangan utama. Lobi, ruang tunggu, dan restoran memberi tempat untuk beristirahat di sela kunjungan.",
  },
  "klinik-kelapa-dua": {
    title: "Klinik dengan Area Perawatan Terpisah",
    location: "Kelapa Dua",
    excerpt:
      "Lobi dan apotek melayani pengunjung, sementara pemeriksaan dan pijat memiliki ruang tersendiri.",
    description:
      "Di lobi, penataan furnitur mengikuti kebutuhan pengunjung yang datang dan menunggu. Di ruang dokter dan ruang pijat, letak meja dan tempat perawatan disesuaikan dengan cara petugas mendampingi pasien.",
  },
};

const sequence = [
  "rumah-jagakarsa",
  "modern-scandinavian-kitchen-set",
  "natural-industrial-bedroom",
  "modern-industrial-office",
  "klinik-kelapa-dua",
  "space-center",
];

const views: Record<string, number[]> = {
  living: [1, 2, 0],
  kitchen: [0, 1, 2],
  bedroom: [0, 2, 1, 3],
  office: [0, 1, 2],
  clinic: [0, 2, 3, 1],
  space: [0, 3, 2, 1],
};

export function orderProjects(projects: Project[]) {
  if (
    !projects.every(
      (p) => p.coverImage.portfolioConcept && sequence.includes(p.slug),
    )
  )
    return projects;
  return [...projects].sort(
    (a, b) => sequence.indexOf(a.slug) - sequence.indexOf(b.slug),
  );
}

// Only curate known, visible concept renders. Custom covers keep their catalog order.
export function presentProject(project: Project): Project {
  const copy = concepts[project.slug];
  if (!project.coverImage.portfolioConcept || !copy) return project;
  const images = [project.coverImage, ...project.gallery];
  const work = project.coverImage.src.match(
    /^\/renders\/([a-z]+)-\d+\.webp$/,
  )?.[1];
  const order =
    work && views[work]?.map((i) => "/renders/" + work + "-" + i + ".webp");
  if (!order || !images.every((image) => order.includes(image.src)))
    return { ...project, ...copy };
  const [coverImage, ...gallery] = images.sort(
    (a, b) => order.indexOf(a.src) - order.indexOf(b.src),
  );
  return { ...project, ...copy, coverImage, gallery };
}
