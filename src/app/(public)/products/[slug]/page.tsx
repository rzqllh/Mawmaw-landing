import { Copy, LocalImage as Image } from "@/components/layout/language";
import { notFound } from "next/navigation";

import Link from "next/link";
import { furniture, ReferenceCredit } from "@/components/layout/furniture";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return furniture.map(({ id }) => ({ slug: id }));
}

async function product({ params }: Props) {
  const { slug } = await params;
  return furniture.find((item) => item.id === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const item = await product(props);
  return {
    title: item.name + " custom",
    description: item.intro,
    alternates: { canonical: "/products/" + item.id },
  };
}
export default async function ProductDetail(props: Props) {
  const item = await product(props);
  return (
    <article className="section-container product-detail">
      <Link href="/products" className="studio-inline">
        <Copy>← Semua furnitur</Copy>
      </Link>
      <div className="product-pair" data-piece={item.id}>
        <figure>
          <div className="studio-image">
            <Image
              fill
              preload
              src={"/images/showroom/" + item.id + ".webp"}
              alt={"Referensi " + item.name.toLowerCase()}
              className="object-cover"
              sizes="(min-width:768px) 48vw, 94vw"
            />
          </div>
          <figcaption>
            <ReferenceCredit id={item.id} />
          </figcaption>
        </figure>
        <div>
          <Link
            href={
              "/products?room=" + encodeURIComponent(item.room) + "#furnitur"
            }
            className="studio-inline"
          >
            <Copy>{item.room}</Copy>
          </Link>
          <h1 className="display-title">
            <Copy>{item.name}</Copy>
          </h1>
          <p>
            <Copy>{item.intro}</Copy>
          </p>
          <dl>
            <dt>
              <Copy>Yang perlu diukur</Copy>
            </dt>
            <dd>
              <Copy>{item.measure}</Copy>.
            </dd>
            <dt>
              <Copy>Pilihan desain</Copy>
            </dt>
            <dd>
              <Copy>{item.options}</Copy>.
            </dd>
          </dl>
          <p>
            <Copy>{item.note}</Copy>
          </p>
          <Link className="studio-action" href={"/contact?product=" + item.id}>
            <Copy>Minta penawaran</Copy>
          </Link>
          <p className="text-sm">
            <Copy>
              Pesan awal sudah disiapkan. Anda bisa mengubahnya sebelum
              mengirim.
            </Copy>
          </p>
        </div>
      </div>
    </article>
  );
}
