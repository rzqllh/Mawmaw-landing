import Link from "next/link";
import Image from "next/image";

export function SiteBrand({ name }: { name: string }) {
  return (
    <Link className="studio-brand" href="/" aria-label={name + ", beranda"}>
      <Image src="/brand/mawmaw-icon.png" alt="" width={40} height={40} sizes="40px" />
      <span>{name}</span>
    </Link>
  );
}
