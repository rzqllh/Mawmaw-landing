import { Copy, LocalNav } from "@/components/layout/language";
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
            {editorialCopy("footerHeadline", headline) && <p className="studio-subtitle"><Copy>{editorialCopy("footerHeadline", headline)}</Copy></p>}
            {editorialCopy("footerSummary", summary) && <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-white/80"><Copy>{editorialCopy("footerSummary", summary)}</Copy></p>}
          </div>
        )}
        <div className="footer-index">
          <SiteBrand name={name} />
          <LocalNav aria-label="Navigasi kaki halaman" className="flex flex-wrap gap-x-6">
            {links.map(({ label, href }) => (
              <a key={href} href={href}><Copy>{label}</Copy></a>
            ))}
          </LocalNav>
          <a href="#main-content" className="studio-inline"><Copy>Ke atas ↑</Copy></a>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 border-t border-white/25 pt-3 text-sm">
          <span><Copy>{copyright || "© " + name}</Copy></span>
          <Link href="/kebijakan-privasi"><Copy>Kebijakan privasi</Copy></Link>
        </div>
      </div>
    </footer>
  );
}
