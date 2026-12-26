import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { getSiteSettings } from "@/features/settings";
import { siteConfig } from "@/data/public-content";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Kebijakan privasi Mawmaw Interior mengenai pengumpulan, penggunaan, dan perlindungan data konsultasi proyek Anda.",
};

export default async function PrivacyPolicyPage() {
  const settings = await getSiteSettings();
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.email) ? settings.email : null;
  return (
    <>
      <PageHero
        label="Informasi Legal"
        title="Kebijakan Privasi"
        description="Cara informasi konsultasi digunakan dan bagaimana Anda dapat menghubungi kami mengenai data Anda."
      />

      <section className="section-container section-y max-w-4xl">
        <div className="space-y-12 font-sans text-forest-900/80 leading-relaxed">
          <Reveal>
            <div className="space-y-4">
              <h2 className="font-serif text-2xl md:text-3xl text-forest-900 font-semibold">
                1. Pengantar
              </h2>
              <p>
                Mawmaw Interior (&ldquo;kami&rdquo;) menghargai dan berkomitmen menjaga privasi setiap klien dan pengunjung website kami ({siteConfig.url}). Dokumen ini menjelaskan bagaimana kami mengumpulkan, menggunakan, menyimpan, dan melindungi informasi pribadi yang Anda berikan saat berinteraksi dengan layanan dan website kami.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.05}>
            <div className="space-y-4 border-t border-forest-900/10 pt-8">
              <h2 className="font-serif text-2xl md:text-3xl text-forest-900 font-semibold">
                2. Data yang Kami Kumpulkan
              </h2>
              <p>
                Kami mengumpulkan informasi yang Anda berikan secara sukarela melalui formulir kontak langsung maupun panduan konsultasi interaktif (Mode Wizard), meliputi:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>Data Identitas & Kontak:</strong> Nama lengkap, alamat email (jika digunakan), serta nomor WhatsApp pada panduan konsultasi.</li>
                <li><strong>Detail Proyek:</strong> Tipe proyek (misal: hunian, apartemen, kafe, kantor), lokasi atau kota pelaksanaan, ruang lingkup yang dibutuhkan, estimasi linimasa, preferensi gaya atau anggaran, dan pesan deskripsi proyek.</li>
                <li><strong>Data Teknis:</strong> Informasi browser, log akses, dan alamat IP dapat diproses untuk keamanan sistem dan pencegahan spam.</li>
              </ul>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="space-y-4 border-t border-forest-900/10 pt-8">
              <h2 className="font-serif text-2xl md:text-3xl text-forest-900 font-semibold">
                3. Tujuan Penggunaan Data
              </h2>
              <p>Informasi yang Anda sampaikan digunakan secara eksklusif untuk:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Menghubungi Anda terkait permohonan konsultasi desain interior.</li>
                <li>Mempersiapkan analisis awal kebutuhan, estimasi ruang lingkup, dan rekomendasi pendekatan desain yang relevan.</li>
                <li>Melakukan komunikasi koordinasi selama proyek berlangsung apabila Anda memutuskan untuk bekerjasama.</li>
                <li>Menjaga keamanan operasional website dari aktivitas mencurigakan atau pengiriman formulir otomatis (spam).</li>
              </ul>
              <p className="font-medium text-forest-900">
                Untuk pertanyaan tentang penggunaan atau pengelolaan informasi konsultasi Anda, hubungi studio melalui kontak di bawah.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="space-y-4 border-t border-forest-900/10 pt-8">
              <h2 className="font-serif text-2xl md:text-3xl text-forest-900 font-semibold">
                4. Penyimpanan & Keamanan Informasi
              </h2>
              <p>
                Detail yang dikirim disimpan untuk menindaklanjuti konsultasi. Pemberitahuan dapat diproses melalui layanan email. Jika Anda memilih melanjutkan melalui WhatsApp, informasi yang Anda kirim di sana juga tunduk pada kebijakan layanan tersebut. Untuk informasi mengenai masa penyimpanan dan pengelolaan data, hubungi studio.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="space-y-4 border-t border-forest-900/10 pt-8">
              <h2 className="font-serif text-2xl md:text-3xl text-forest-900 font-semibold">
                5. Hak Anda
              </h2>
              <p>
                Anda dapat mengajukan permohonan salinan, pembaruan, koreksi, atau penghapusan data konsultasi Anda.
              </p>
              <p>
                Untuk mengajukan permohonan tersebut atau menanyakan privasi, gunakan{" "}{email ? <>email{" "}<Link href={`mailto:${email}`} className="font-bold text-forest-900 underline underline-offset-4">{email}</Link></> : <Link href="/#kontak" className="font-bold text-forest-900 underline underline-offset-4">formulir konsultasi</Link>}.

              </p>
            </div>
          </Reveal>

          <Reveal delay={0.25}>
            <div className="border-t border-forest-900/10 pt-8 text-xs text-forest-900/50">
              <p>Informasi penggunaan data konsultasi</p>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
