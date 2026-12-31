import { PageHero } from "@/components/layout/page-hero";
import { Furniture } from "@/components/layout/furniture";

export const metadata = {
  title: "Furnitur custom",
  description:
    "Pilih jenis furnitur untuk melihat pilihan desain dan meminta penawaran.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ room?: string; type?: string }>;
}) {
  const { room, type } = await searchParams;
  return (
    <>
      <PageHero title={metadata.title} />
      <Furniture catalog type={type} room={room} />
    </>
  );
}
