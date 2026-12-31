"use client";
import { Copy, LanguageSwitch, useCopy } from "@/components/layout/language";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { List, X } from "@phosphor-icons/react/dist/ssr";
import { useModalFocus } from "@/hooks/use-modal-focus";
import type { NavItem } from "@/data/public-content";
import { SiteBrand } from "./site-brand";

export function SiteHeader({
  name,
  links,
}: {
  name: string;
  links: NavItem[];
}) {
  const translate = useCopy();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  useModalFocus(open, panel, () => setOpen(false), close);

  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = row.current;
    if (!bar) return;
    const [brand, nav, language, inquiry, menu] = Array.from(bar.children);
    const wordmark = brand.querySelector("span")!;
    const logo = brand.querySelector("img")!;
    const width = (node: Element) => node.getBoundingClientRect().width;
    const observer = new ResizeObserver(() => {
      const style = getComputedStyle(bar);
      const available =
        bar.clientWidth -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight);
      const gap = parseFloat(style.columnGap);
      const mark =
        width(logo) +
        width(wordmark) +
        parseFloat(getComputedStyle(brand).columnGap);
      const desktop =
        mark + width(nav) + width(language) + 2 * gap <= available;
      const base = width(language) + width(menu) + 2 * gap;
      const cta =
        !desktop && base + width(logo) + width(inquiry) + gap <= available;
      const fullName =
        desktop || base + mark + (cta ? width(inquiry) + gap : 0) <= available;
      bar.dataset.layout = desktop ? "wide" : cta ? "compact" : "menu";
      bar.dataset.name = fullName ? "full" : "icon";
      if (desktop) setOpen(false);
    });
    [bar, wordmark, logo, nav, language, inquiry, menu].forEach((node) =>
      observer.observe(node),
    );
    return () => observer.disconnect();
  }, []);

  const navigation = links.map(({ href, label }) => (
    <a
      key={href}
      href={href}
      onClick={() => setOpen(false)}
      aria-current={
        pathname === href
          ? "page"
          : pathname.startsWith(href + "/")
            ? "location"
            : undefined
      }
    >
      <Copy>{label}</Copy>
    </a>
  ));

  return (
    <header className="studio-header" data-site-header>
      <div className="section-container header-row" ref={row}>
        <SiteBrand name={name} />
        <nav aria-label={translate("Navigasi utama")} className="studio-links">
          {navigation}
        </nav>
        <LanguageSwitch />
        <Link href="/consultation" className="mobile-inquiry">
          <Copy>Mulai konsultasi</Copy>
        </Link>
        <button
          type="button"
          aria-label={translate("Buka menu")}
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-controls={open ? "mobile-navigation-dialog" : undefined}
          className="studio-menu-button"
          onClick={() => setOpen(true)}
        >
          <List aria-hidden size={26} />
        </button>
      </div>
      {open && (
        <div
          id="mobile-navigation-dialog"
          role="dialog"
          aria-label={translate("Menu navigasi")}
          aria-modal="true"
          ref={panel}
          tabIndex={-1}
          className="studio-menu"
        >
          <div className="section-container">
            <div className="flex items-center justify-between gap-4">
              <SiteBrand name={name} />
              <button
                type="button"
                ref={close}
                aria-label={translate("Tutup menu")}
                className="studio-menu-button"
                onClick={() => setOpen(false)}
              >
                <X aria-hidden size={24} />
              </button>
            </div>
            <nav
              aria-label={translate("Navigasi utama")}
              className="studio-links"
            >
              {navigation}
            </nav>
          </div>
        </div>
      )}
      <noscript>
        <nav className="section-container flex flex-wrap gap-x-5 py-3 text-sm">
          {navigation}
        </nav>
      </noscript>
    </header>
  );
}
