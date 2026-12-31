"use client";
import { useRouter } from "next/navigation";
import { useCopy } from "./language";

export function FurnitureFilter({
  types,
  room,
  type,
}: {
  types: string[];
  room?: string;
  type?: string;
}) {
  const router = useRouter();
  const t = useCopy();
  return (
    <select
      value={type ?? ""}
      aria-label={t("Jenis furnitur")}
      onChange={(event) => {
        const query = new URLSearchParams();
        if (room) query.set("room", room);
        if (event.target.value) query.set("type", event.target.value);
        router.push(
          "/products" + (query.size ? "?" + query : "") + "#furnitur",
        );
      }}
    >
      <option value="">{t("Semua jenis")}</option>
      {types.map((name) => (
        <option key={name} value={name}>
          {t(name)}
        </option>
      ))}
    </select>
  );
}
