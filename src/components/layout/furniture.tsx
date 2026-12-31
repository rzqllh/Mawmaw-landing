import {
  Copy,
  LocalImage as Image,
  LocalNav,
} from "@/components/layout/language";

import Link from "next/link";
import { FurnitureFilter } from "./furniture-filter";
import credits from "./photo-credits.json";

const rooms = ["Dapur", "Kamar tidur", "Ruang kerja", "Foyer"];

export const furniture = [
  {
    id: "kabinet",
    room: "Dapur",
    name: "Kabinet dapur",
    type: "Kabinet",
    intro:
      "Kabinet atas dan bawah bisa dibagi antara peralatan harian dan persediaan yang jarang dipakai.",
    measure: "Panjang dinding, letak bak cuci dan kompor",
    options: "Laci panci, rak bumbu, atau pintu lipat",
    note: "Sesuaikan kedalaman kabinet dengan panci terbesar dan tinggi rak dengan jangkauan tangan.",
  },
  {
    id: "lemari",
    room: "Kamar tidur",
    name: "Lemari terbuka",
    type: "Lemari",
    intro:
      "Rak terbuka memudahkan Anda melihat pakaian sekaligus memilih kombinasi untuk hari itu.",
    measure: "Lebar ceruk dan panjang pakaian terpanjang",
    options: "Batang gantung, ambalan, dan laci kecil",
    note: "Bagilah ruang gantung dan rak lipat sesuai jenis pakaian yang paling sering dipakai.",
  },
  {
    id: "penyimpanan",
    room: "Ruang kerja",
    name: "Rak penyimpanan",
    type: "Rak",
    intro:
      "Satukan buku, map, dan peralatan kerja di dinding agar meja tetap leluasa dipakai.",
    measure: "Lebar dinding dan tinggi kotak arsip",
    options: "Rak terbuka, sekat vertikal, atau pintu bawah",
    note: "Ukur tinggi map dan kotak arsip sebelum menentukan jarak antarrak.",
  },
  {
    id: "bangku",
    room: "Foyer",
    name: "Bangku area masuk",
    type: "Bangku",
    intro:
      "Sediakan tempat duduk di area masuk untuk melepas sepatu dan meletakkan tas.",
    measure: "Lebar area masuk dan arah ayun pintu",
    options: "Dudukan kayu, bantalan, atau rak sepatu",
    note: "Sisakan ruang untuk membuka pintu saat seseorang duduk memakai sepatu.",
  },
  {
    id: "island",
    room: "Dapur",
    name: "Kitchen island",
    type: "Meja",
    intro:
      "Meja tengah bisa menjadi tempat meracik bahan sekaligus tempat makan untuk dua orang.",
    measure: "Jarak ke kabinet, kulkas, dan jalur lewat",
    options: "Bidang persiapan, area duduk, atau laci alat makan",
    note: "Periksa jarak ke kabinet di seberangnya saat semua laci terbuka.",
  },
  {
    id: "rak",
    room: "Kamar tidur",
    name: "Rak sisi ranjang",
    type: "Rak",
    intro:
      "Letakkan lampu, kacamata, dan bacaan dekat kasur tanpa memenuhi lantai kamar.",
    measure: "Tinggi kasur dan posisi stopkontak",
    options: "Ambalan melayang, laci, atau ruang kabel",
    note: "Sejajarkan rak dengan permukaan kasur agar buku dan lampu mudah dijangkau.",
  },
] as const;

export function Rooms({
  current,
  catalog,
}: {
  current?: string;
  catalog?: boolean;
}) {
  return (
    <LocalNav className="room-list" aria-label="Furnitur per ruang">
      {catalog && (
        <Link
          href="/products#furnitur"
          aria-current={!current ? "page" : undefined}
        >
          <Copy>Semua ruang</Copy>
        </Link>
      )}
      {rooms.map((name) => (
        <Link
          key={name}
          href={"/products?room=" + encodeURIComponent(name) + "#furnitur"}
          aria-current={current === name ? "page" : undefined}
        >
          <Copy>{name}</Copy>
        </Link>
      ))}
    </LocalNav>
  );
}

export function ReferenceCredit({ id }: { id: keyof typeof credits }) {
  const photo = credits[id];
  return (
    <span className="photo-credit">
      <Copy>Foto referensi ·</Copy> <a href={photo.url}>{photo.author}</a> ·{" "}
      <a href="https://unsplash.com/license">
        <Copy>Unsplash License</Copy>
      </a>
    </span>
  );
}

export function Furniture({
  room,
  type,
  catalog = false,
}: {
  room?: string;
  type?: string;
  catalog?: boolean;
}) {
  const selected = rooms.find((name) => name === room);
  const types = [...new Set(furniture.map((item) => item.type))];
  const filter = types.find((t) => t === type);
  const items = !catalog
    ? furniture.slice(0, 4)
    : furniture.filter(
        (item) =>
          (!selected || selected === item.room) &&
          (!filter || item.type === filter),
      );
  return (
    <section
      id="furnitur"
      className={catalog ? "product-index" : "joinery"}
      aria-labelledby="furniture-title"
    >
      <div className="section-container">
        <div className={catalog ? "sr-only" : "studio-section-heading"}>
          <h2 id="furniture-title" className="studio-title">
            <Copy>{selected ?? "Furnitur sesuai ukuran"}</Copy>
          </h2>
          {!catalog && (
            <Link className="studio-inline" href="/products">
              <Copy>Semua furnitur</Copy>
            </Link>
          )}
        </div>
        <div className="discovery">
          <Rooms current={selected} catalog={catalog} />
          {catalog && (
            <div className="type-choice">
              <FurnitureFilter room={selected} type={filter} types={types} />
              <span aria-live="polite">
                {items.length}{" "}
                <Copy>{items.length === 1 ? "pilihan" : "hasil"}</Copy>
              </span>
              {(selected || filter) && (
                <Link className="studio-inline" href="/products#furnitur">
                  <Copy>Hapus filter</Copy>
                </Link>
              )}
            </div>
          )}
        </div>
        <p className="reference-note">
          <Copy>Foto referensi · Ukuran dan bahan bisa disesuaikan.</Copy>
        </p>
        <div className="furniture-list">
          {items.map((item) => (
            <article key={item.id} data-piece={item.id}>
              <Link href={"/products/" + item.id}>
                <div className="studio-image">
                  <Image
                    fill
                    src={"/images/showroom/" + item.id + ".webp"}
                    alt=""
                    sizes={
                      catalog
                        ? "(min-width:768px) 32vw, 46vw"
                        : "(min-width:768px) 23vw, 46vw"
                    }
                    className="object-cover"
                  />
                </div>

                <h3>
                  <Copy>{item.name}</Copy>
                </h3>
              </Link>
            </article>
          ))}
        </div>
        {!items.length && (
          <p>
            <Copy>Jenis ini belum tersedia untuk ruang yang dipilih.</Copy>{" "}
            <Link href="/products" className="studio-inline">
              <Copy>Lihat semua pilihan</Copy>
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}
