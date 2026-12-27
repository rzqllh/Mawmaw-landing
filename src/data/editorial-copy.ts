const copy = {
  aboutTitle: ["", "Mawmaw Interior, desain yang berangkat dari hati."],
  aboutDescription: ["", "Kami percaya bahwa ruang yang baik bukan hanya soal estetika, tapi juga tentang bagaimana ruang tersebut mendukung aktivitas, kenyamanan, dan kebahagiaan Anda setiap hari."],
  aboutBadgeTitle: ["", "Pendekatan personal"],
  aboutBadgeDesc: ["", "Setiap keputusan desain dimulai dari ritme hidup klien."],
  servicesTitle: ["Layanan desain", "Layanan desain interior untuk setiap tahap ruang.", "Solusi desain interior yang lengkap untuk Anda."],
  servicesDesc: ["", "Kami membantu merancang ruang dari arah besar hingga detail keseharian, dengan proses yang tenang dan jelas."],
  projectsTitle: ["Portofolio", "Karya Unggulan", "Ruang-ruang yang kami banggakan."],
  projectsDesc: ["", "Pilihan proyek interior yang telah kami rancang dengan sentuhan personal.", "Pilihan proyek yang menunjukkan cara kami menyeimbangkan karakter, fungsi, dan rasa nyaman."],
  articlesTitle: ["Catatan desain", "Inspirasi dan wawasan desain.", "Inspirasi & Wawasan"],
  articlesDesc: ["", "Catatan ringan untuk membantu Anda melihat rumah, usaha, dan ruang sehari-hari dengan lebih jernih.", "Catatan dan panduan seputar desain interior dan tata ruang."],
  contactTitle: ["Diskusikan rencana ruang Anda", "Mari wujudkan ruang impian Anda.", "Mari diskusikan rencana ruang Anda."],
  contactDesc: ["Ceritakan jenis ruang, lokasi, dan bagian yang ingin Anda ubah.", "Ceritakan rencana Anda untuk memulai konsultasi.", "Isi formulir ini dan tim Mawmaw Interior akan menghubungi Anda untuk memahami kebutuhan proyek secara lebih detail."],
  footerHeadline: ["", "Ruang yang terasa personal, hangat, dan matang."],
  footerSummary: ["", "Studio desain interior yang menciptakan ruang hangat, fungsional, dan elegan untuk kehidupan yang lebih baik."],
} as const;
type Field = keyof typeof copy;

export function customEditorialText(field: Field, value?: string | null) {
  const text = value?.trim() || "";
  return (copy[field] as readonly string[]).includes(text) ? "" : text;
}

export function editorialCopy(field: Field, value?: string | null) {
  return customEditorialText(field, value) || copy[field][0];
}
