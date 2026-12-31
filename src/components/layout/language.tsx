"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ComponentProps, type ReactNode } from "react";
import Image, { type ImageProps } from "next/image";
import { usePathname } from "next/navigation";
import { english } from "./translate";

const Language = createContext(false);
const key = "mawmaw-language";
let memory: boolean | undefined;

function readLanguage() {
  if (memory !== undefined) return memory;
  try { return localStorage.getItem(key) === "en"; } catch { return false; }
}

function subscribe(changed: () => void) {
  function sync(event: StorageEvent) {
    if (event.key === key || event.key === null) { memory = undefined; changed(); }
  }
  window.addEventListener("storage", sync);
  window.addEventListener(key, changed);
  return () => {
    window.removeEventListener("storage", sync);
    window.removeEventListener(key, changed);
  };
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const en = useSyncExternalStore(subscribe, readLanguage, () => false);
  const path = usePathname();
  useEffect(() => {
    document.documentElement.lang = en ? "en" : "id";
    if (!en) return;
    // Next may stream metadata after the page. Restore only values we still own.
    const originals = new Map<Element, [string, string]>();
    function update() {
      for (const tag of document.head.querySelectorAll("title,meta[name=description],meta[property='og:title'],meta[property='og:description'],meta[name='twitter:title'],meta[name='twitter:description']")) {
        const id = tag.getAttribute("content") ?? tag.textContent ?? "";
        const value = english(id);
        if (value === id) continue;
        originals.set(tag, [id, value]);
        if (tag instanceof HTMLMetaElement) tag.content = value;
        else tag.textContent = value;
      }
    }
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.head, { subtree: true, childList: true, characterData: true, attributeFilter: ["content"] });
    return () => {
      observer.disconnect();
      document.documentElement.lang = "id";
      originals.forEach(([id, value], tag) => {
        if (tag instanceof HTMLMetaElement) { if (tag.content === value) tag.content = id; }
        else if (tag.textContent === value) tag.textContent = id;
      });
    };
  }, [en, path]);
  return <Language.Provider value={en}>{children}</Language.Provider>;
}

const identity = (value: string) => value;
export function useCopy() { return useContext(Language) ? english : identity; }

export function LanguageSwitch() {
  const en = useContext(Language);
  return <button type="button" className="language-switch" lang={en ? "id" : "en"}
    aria-label={en ? "ID · Bahasa Indonesia" : "EN · Switch to English"}
    onClick={() => {
      memory = !en;
      try { localStorage.setItem(key, memory ? "en" : "id"); } catch { /* Keep this tab usable without storage. */ }
      window.dispatchEvent(new Event(key));
    }}>{en ? "ID" : "EN"}</button>;
}

export function Copy({ children }: { children?: ReactNode }) {
  const t = useCopy();
  return typeof children === "string" ? t(children) : children;
}

export function LocalImage({alt, ...props}: ImageProps) {
  const t = useCopy();
  const [failure, setFailure] = useState<{ src: ImageProps["src"]; retry: boolean }>();
  const retry = failure?.src === props.src && failure.retry;
  if (failure?.src === props.src && !retry) {
    return <span className="media-fallback" role="img" aria-label={t(alt) || t("Foto tidak tersedia")}>{t("Foto tidak tersedia")}</span>;
  }
  return <Image {...props} alt={t(alt)} unoptimized={retry || props.unoptimized}
    onError={() => {
      const local = typeof props.src === "string" && /^\/(?!\/)/.test(props.src);
      setFailure({src: props.src, retry: local && !props.unoptimized && !retry});
    }} />;
}

export function LocalNav(props: ComponentProps<"nav">) {
  const t = useCopy();
  return <nav {...props} aria-label={t(props["aria-label"] ?? "")} />;
}

export function LocalSection(props: ComponentProps<"section">) {
  const t = useCopy();
  return <section {...props} aria-label={t(props["aria-label"] ?? "")} />;
}

export function LocalArticle({children, translated}: {children: ReactNode; translated: ReactNode}) {
  return useContext(Language) ? translated : children;
}
