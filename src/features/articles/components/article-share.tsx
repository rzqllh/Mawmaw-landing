"use client";

import { useRef, useState } from "react";
import { Link as LinkIcon, WhatsappLogo } from "@phosphor-icons/react/dist/ssr";

export function ArticleShare({ title, publicUrl }: { title: string; publicUrl: string }) {
  const [state, setState] = useState<"idle" | "pending" | "copied" | "manual">("idle");
  const busy = useRef(false);
  const [url, setUrl] = useState("");

  async function copyLink() {
    if (busy.current) return;
    busy.current = true;
    setState("pending");
    // Share only the public path, excluding preview query strings and anchors.
    const articleUrl = window.location.origin + window.location.pathname;
    try {
      await navigator.clipboard.writeText(articleUrl);
      setState("copied");
    } catch {
      setUrl(articleUrl);
      setState("manual");
    } finally {
      busy.current = false;
    }
  }

  return (
    <section aria-label={"Bagikan artikel " + title}>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <button type="button" className="studio-inline" onClick={copyLink} disabled={state === "pending"}>
          <LinkIcon aria-hidden size={20} />{state === "pending" ? "Menyalin…" : "Salin tautan"}
        </button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(title + " " + publicUrl)}`}
          className="studio-inline" target="_blank" rel="noopener noreferrer">
          <WhatsappLogo aria-hidden size={20} /> WhatsApp<span className="sr-only"> (tab baru)</span>
        </a>
        <span role="status" className="text-sm">{state === "copied" ? "Tautan tersalin." : ""}</span>
      </div>
      {state === "manual" && (
        <div className="mt-3">
          <p role="alert">Tautan belum tersalin. Salin alamat di bawah ini.</p>
          <input type="text" aria-label="Tautan artikel" readOnly value={url}
            onFocus={event => event.currentTarget.select()}
            className="mt-3 min-h-12 w-full border border-forest-500 p-3" />
        </div>
      )}
    </section>
  );
}
