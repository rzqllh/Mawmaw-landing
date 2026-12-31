import { EnquiryPage } from "../enquiry";
import type { EnquiryQuery } from "@/components/layout/enquiry-context";

export const metadata = {
  title: "Konsultasi interior",
  description:
    "Siapkan perkiraan luas, lokasi, dan anggaran. Anda bisa kembali ke langkah sebelumnya untuk mengubah jawaban.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<EnquiryQuery>;
}) {
  return <EnquiryPage query={await searchParams} {...metadata} />;
}
