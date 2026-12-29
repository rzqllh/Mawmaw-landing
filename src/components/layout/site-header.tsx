"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import { List, X } from "@phosphor-icons/react/dist/ssr";
import { useModalFocus } from "@/hooks/use-modal-focus";
import type { NavItem } from "@/data/public-content";
import { SiteBrand } from "./site-brand";

export function SiteHeader({ name, links }: { name: string; links: NavItem[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  useModalFocus(open, panel, () => setOpen(false), close);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnResize = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener("change", closeOnResize);
    return () => desktop.removeEventListener("change", closeOnResize);
  }, []);

  useEffect(() => {
    if (pathname !== "/") return;
    const sections = links.map(item => document.getElementById(item.href.slice(2)));
    let frame = 0;
    function update() {
      frame = 0;
      const section = sections.find(el => {
        const rect = el?.getBoundingClientRect();
        return rect && rect.top <= 130 && rect.bottom > 130;
      });
      setCurrent(section ? "/#" + section.id : "");
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname, links]);

  function navigate(event: MouseEvent<HTMLAnchorElement>, href: string) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setOpen(false);
    if (pathname !== "/" || !href.startsWith("/#")) return;
    const section = document.getElementById(href.slice(2));
    if (!section) return;
    event.preventDefault();
    if (window.location.hash !== href.slice(1)) window.history.pushState(null, "", href);
    // Wait for the dialog to release its scroll lock and restore trigger focus.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      section.scrollIntoView({ block: "start" });
      section.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
    }));
  }

  const active = pathname.startsWith("/projects") ? "/#proyek"
    : pathname.startsWith("/articles") ? "/#artikel" : pathname === "/" ? current : "";
  const navigation = links.map(({ href, label }) => (
    <a key={href} href={href} onClick={event => navigate(event, href)}
      aria-current={active === href || (href === "/projects" && pathname.startsWith("/projects")) ? "location" : undefined}>
      {label}
    </a>
  ));

  return (
    <header className="studio-header" data-site-header>
      <div className="section-container flex items-center justify-between gap-4">
        <SiteBrand name={name} />
        <nav aria-label="Navigasi utama" className="studio-links hidden lg:flex">{navigation}</nav>
        <button type="button" aria-label="Buka menu" aria-expanded={open} aria-haspopup="dialog"
          aria-controls={open ? "mobile-navigation-dialog" : undefined}
          className="studio-menu-button lg:hidden" onClick={() => setOpen(true)}>
          <List aria-hidden size={26} />
        </button>
      </div>
      {open && (
        <div id="mobile-navigation-dialog" role="dialog" aria-label="Menu navigasi" aria-modal="true"
          ref={panel} tabIndex={-1} className="studio-menu">
          <div className="section-container">
            <div className="flex items-center justify-between gap-4">
              <SiteBrand name={name} />
              <button type="button" ref={close} aria-label="Tutup menu" className="studio-menu-button"
                onClick={() => setOpen(false)}>
                <X aria-hidden size={24} />
              </button>
            </div>
            <nav aria-label="Navigasi utama" className="studio-links">{navigation}</nav>
          </div>
        </div>
      )}
      <noscript>
        <nav className="section-container flex flex-wrap gap-x-5 py-3 text-sm lg:hidden">{navigation}</nav>
      </noscript>
    </header>
  );
}
