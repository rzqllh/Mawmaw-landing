import { Copy } from "@/components/layout/language";
import { PageHero } from "@/components/layout/page-hero";
import Link from "next/link";
import { getSiteSettings } from "@/features/settings";
import { ServicesSection } from "@/features/services";

export const metadata = {
  title: "Layanan interior",
  description:
    "Mau mengubah denah, memilih bahan, atau melihat gambaran ruang sebelum mulai pengerjaan?",
};

export default async function ServicesPage() {
  return (
    <>
      <PageHero title={metadata.title} description={metadata.description} />
      <ServicesSection settings={await getSiteSettings()} />
      <section
        className="brief-guide section-container studio-band"
        aria-labelledby="brief-title"
      >
        <div>
          <h2 className="studio-title" id="brief-title">
            <Copy>Mulai dari keseharian Anda</Copy>
          </h2>
        </div>
        <ol>
          <li>
            <strong>
              <Copy>Ceritakan aktivitas di ruang Anda</Copy>
            </strong>
            <p>
              <Copy>
                Siapa yang memakai ruang ini? Bagian mana yang terasa sempit
                atau sulit dijangkau?
              </Copy>
            </p>
          </li>
          <li>
            <strong>
              <Copy>Tentukan prioritas</Copy>
            </strong>
            <p>
              <Copy>
                Pilih kebutuhan utama, dari tata letak dan penyimpanan hingga
                furnitur dan pengerjaan interior.
              </Copy>
            </p>
          </li>
          <li>
            <strong>
              <Copy>Bagikan rencana proyek</Copy>
            </strong>
            <p>
              <Copy>
                Sampaikan lokasi, perkiraan anggaran, dan waktu pengerjaan lewat
              </Copy>{" "}
              <Link href="/consultation">
                <Copy>panduan konsultasi</Copy>
              </Link>
              .
            </p>
          </li>
        </ol>
      </section>
    </>
  );
}
