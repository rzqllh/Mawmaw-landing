"use client";
import { Copy, useCopy } from "@/components/layout/language";

import { useRef, useState } from "react";
import { Link as LinkIcon, WhatsappLogo } from "@phosphor-icons/react/dist/ssr";

export function ArticleShare({ title, publicUrl }: { title: string; publicUrl: string }) {
  const translate = useCopy();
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
    <section aria-label={translate("Bagikan artikel") + " " + translate(title)}>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <button type="button" className="studio-inline" onClick={copyLink} disabled={state === "pending"}>
          <LinkIcon aria-hidden size={20} /><Copy>{state === "pending" ? "Menyalin…" : "Salin tautan"}</Copy>
        </button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(translate(title) + " " + publicUrl)}`}
          className="studio-inline" target="_blank" rel="noopener noreferrer">
          <WhatsappLogo aria-hidden size={20} /> <Copy>WhatsApp</Copy><span className="sr-only"> <Copy>(tab baru)</Copy></span>
        </a>
        <span role="status" className="text-sm"><Copy>{state === "copied" ? "Tautan tersalin." : ""}</Copy></span>
      </div>
      {state === "manual" && (
        <div className="mt-3">
          <p role="alert"><Copy>Tautan belum tersalin. Salin alamat di bawah ini.</Copy></p>
          <input type="text" aria-label={translate("Tautan artikel")} readOnly value={url}
            onFocus={event => event.currentTarget.select()}
            className="mt-3 min-h-12 w-full border border-forest-500 p-3" />
        </div>
      )}
    </section>
  );
}
