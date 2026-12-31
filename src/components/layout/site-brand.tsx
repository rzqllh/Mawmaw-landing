"use client";
import { useCopy } from "@/components/layout/language";

import Link from "next/link";
import Image from "next/image";

export function SiteBrand({ name }: { name: string }) {
  const translate = useCopy();
  return (
    <Link className="studio-brand" href="/" aria-label={name + ", " + translate("beranda")}>
      <Image src="/brand/mawmaw-icon.png" alt="" width={40} height={40} sizes="40px" />
      <span>{name}</span>
    </Link>
  );
}
