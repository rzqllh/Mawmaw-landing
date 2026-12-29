import { editorialCopy } from "@/data/editorial-copy";
import Link from "next/link";
import type { NavItem } from "@/data/public-content";
import { SiteBrand } from "./site-brand";

export function SiteFooter({ name, links, headline, summary, copyright }: { name: string; links: NavItem[]; headline: string; summary: string; copyright: string }) {
  return (
    <footer className="studio-footer">
      <div className="section-container">
        {(editorialCopy("footerHeadline", headline) || editorialCopy("footerSummary", summary)) && (
          <div className="mb-7 border-b border-white/25 pb-5">
            {editorialCopy("footerHeadline", headline) && <p className="studio-subtitle">{editorialCopy("footerHeadline", headline)}</p>}
            {editorialCopy("footerSummary", summary) && <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-white/80">{editorialCopy("footerSummary", summary)}</p>}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-6">
          <SiteBrand name={name} />
          <nav aria-label="Navigasi kaki halaman" className="flex flex-wrap gap-x-6">
            {links.map(({ label, href }) => (
              <a key={href} href={href}>{label}</a>
            ))}
          </nav>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 border-t border-white/25 pt-3 text-sm">
          <span>{copyright || "© " + name}</span>
          <Link href="/kebijakan-privasi">Kebijakan privasi</Link>
        </div>
      </div>
    </footer>
  );
}
