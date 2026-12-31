import { Copy, LocalNav } from "@/components/layout/language";
import Link from "next/link";

export function filterCatalog<T extends { category: string }>(
  items: T[], requested?: string | string[],
) {
  const categories = [...new Set(items.map(item => item.category).filter(Boolean))];
  const current = typeof requested === "string" && categories.includes(requested) ? requested : "";
  return {
    categories,
    current,
    visible: current ? items.filter(item => item.category === current) : items,
  };
}

export function CatalogFilters({ path, categories, current }: {
  path: "/projects" | "/articles";
  categories: string[];
  current: string;
}) {
  if (!categories.length) return null;
  return (
    <LocalNav aria-label={path === "/projects" ? "Kategori portofolio" : "Kategori artikel"} className="catalog-filters">
      {["", ...categories].map(category => (
        <Link key={category} prefetch={false}
          href={category ? path + "?category=" + encodeURIComponent(category) : path}
          aria-current={category === current ? "page" : undefined}>
          <Copy>{category || "Semua"}</Copy>
        </Link>
      ))}
    </LocalNav>
  );
}
