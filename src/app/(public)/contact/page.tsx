import { EnquiryPage } from "../enquiry";
import type { EnquiryQuery } from "@/components/layout/enquiry-context";

export const metadata = {
  title: "Hubungi studio",
  description:
    "Tanyakan pilihan furnitur atau ceritakan rencana ruang Anda. Cantumkan email untuk menerima balasan.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<EnquiryQuery>;
}) {
  return <EnquiryPage direct query={await searchParams} {...metadata} />;
}
