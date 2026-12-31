import { Copy } from "@/components/layout/language";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { siteConfig } from "@/data/public-content";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Kebijakan privasi Mawmaw Interior mengenai pengumpulan, penggunaan, dan perlindungan data konsultasi proyek Anda.",
};

export default async function PrivacyPolicyPage() {
  return (
    <>
      <PageHero
        title="Kebijakan Privasi"
        description="Cara informasi konsultasi digunakan dan bagaimana Anda dapat menghubungi kami mengenai data Anda."
      />

      <section className="section-container catalog-results privacy-copy">
        <div className="space-y-12 font-sans text-forest-900/80 leading-relaxed">
          <section>
            <div className="space-y-4">
              <h2 className="font-serif text-2xl md:text-3xl text-forest-900 font-semibold">
                <Copy>1. Pengantar</Copy>
              </h2>
              <p>
                <Copy>
                  Mawmaw Interior (&ldquo;kami&rdquo;) menghargai dan
                  berkomitmen menjaga privasi setiap klien dan pengunjung
                  website kami (
                </Copy>
                {siteConfig.url}
                <Copy>
                  ). Dokumen ini menjelaskan bagaimana kami mengumpulkan,
                  menggunakan, menyimpan, dan melindungi informasi pribadi yang
                  Anda berikan saat berinteraksi dengan layanan dan website
                  kami.
                </Copy>
              </p>
            </div>
          </section>

          <section>
            <div className="space-y-4 border-t border-forest-900/10 pt-8">
              <h2 className="font-serif text-2xl md:text-3xl text-forest-900 font-semibold">
                <Copy>2. Data yang Kami Kumpulkan</Copy>
              </h2>
              <p>
                <Copy>
                  Kami mengumpulkan informasi yang Anda berikan secara sukarela
                  melalui formulir kontak langsung maupun panduan konsultasi
                  interaktif (Mode Wizard), meliputi:
                </Copy>
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <strong>
                    <Copy>Data Identitas & Kontak:</Copy>
                  </strong>{" "}
                  <Copy>
                    Nama lengkap, alamat email (jika digunakan), serta nomor
                    WhatsApp pada panduan konsultasi.
                  </Copy>
                </li>
                <li>
                  <strong>
                    <Copy>Detail Proyek:</Copy>
                  </strong>{" "}
                  <Copy>
                    Tipe proyek (misal: hunian, apartemen, kafe, kantor), lokasi
                    atau kota pelaksanaan, ruang lingkup yang dibutuhkan,
                    estimasi linimasa, preferensi gaya atau anggaran, dan pesan
                    deskripsi proyek.
                  </Copy>
                </li>
                <li>
                  <strong>
                    <Copy>Data Teknis:</Copy>
                  </strong>{" "}
                  <Copy>
                    Informasi browser, log akses, dan alamat IP dapat diproses
                    untuk keamanan sistem dan pencegahan spam.
                  </Copy>
                </li>
              </ul>
            </div>
          </section>

          <section>
            <div className="space-y-4 border-t border-forest-900/10 pt-8">
              <h2 className="font-serif text-2xl md:text-3xl text-forest-900 font-semibold">
                <Copy>3. Tujuan Penggunaan Data</Copy>
              </h2>
              <p>
                <Copy>
                  Informasi yang Anda sampaikan digunakan secara eksklusif
                  untuk:
                </Copy>
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <Copy>
                    Menghubungi Anda terkait permohonan konsultasi desain
                    interior.
                  </Copy>
                </li>
                <li>
                  <Copy>
                    Mempersiapkan analisis awal kebutuhan, estimasi ruang
                    lingkup, dan rekomendasi pendekatan desain yang relevan.
                  </Copy>
                </li>
                <li>
                  <Copy>
                    Melakukan komunikasi koordinasi selama proyek berlangsung
                    apabila Anda memutuskan untuk bekerjasama.
                  </Copy>
                </li>
                <li>
                  <Copy>
                    Menjaga keamanan operasional website dari aktivitas
                    mencurigakan atau pengiriman formulir otomatis (spam).
                  </Copy>
                </li>
              </ul>
              <p className="font-medium text-forest-900">
                <Copy>
                  Untuk pertanyaan tentang penggunaan atau pengelolaan informasi
                  konsultasi Anda, gunakan formulir konsultasi.
                </Copy>
              </p>
            </div>
          </section>

          <section>
            <div className="space-y-4 border-t border-forest-900/10 pt-8">
              <h2 className="font-serif text-2xl md:text-3xl text-forest-900 font-semibold">
                <Copy>4. Penyimpanan & Keamanan Informasi</Copy>
              </h2>
              <p>
                <Copy>
                  Detail yang dikirim disimpan untuk menindaklanjuti konsultasi.
                  Pemberitahuan dapat diproses melalui layanan email. Jika Anda
                  memilih melanjutkan melalui WhatsApp, informasi yang Anda
                  kirim di sana juga tunduk pada kebijakan layanan tersebut.
                  Untuk informasi mengenai masa penyimpanan dan pengelolaan
                  data, hubungi studio.
                </Copy>
              </p>
            </div>
          </section>

          <section>
            <div className="space-y-4 border-t border-forest-900/10 pt-8">
              <h2 className="font-serif text-2xl md:text-3xl text-forest-900 font-semibold">
                <Copy>5. Hak Anda</Copy>
              </h2>
              <p>
                <Copy>
                  Anda dapat mengajukan permohonan salinan, pembaruan, koreksi,
                  atau penghapusan data konsultasi Anda.
                </Copy>
              </p>
              <p>
                <Copy>
                  Untuk mengajukan permohonan tersebut atau menanyakan privasi,
                  gunakan
                </Copy>{" "}
                <Link
                  href="/#kontak"
                  className="font-bold text-forest-900 underline underline-offset-4"
                >
                  <Copy>formulir konsultasi</Copy>
                </Link>
                .
              </p>
            </div>
          </section>

          <Link href="/#kontak" className="studio-action">
            <Copy>Kembali ke konsultasi</Copy>
          </Link>
        </div>
      </section>
    </>
  );
}
