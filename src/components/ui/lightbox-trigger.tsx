"use client";
import { useCopy } from "@/components/layout/language";

import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "motion/react";
import { ArrowsOut } from "@phosphor-icons/react/dist/ssr";
import type { ImageAsset } from "@/data/public-content";
import { Lightbox } from "./lightbox";

type Props = { images: ImageAsset[]; initialIndex?: number; children: ReactNode };

export function LightboxTrigger({ images, initialIndex = 0, children }: Props) {
  const translate = useCopy();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const item = images[initialIndex];
  return (
    <>
      <button type="button" aria-haspopup="dialog"
        aria-label={`${translate("Buka gambar dalam tampilan penuh")}: ${translate(item.alt) || translate("Gambar") + " " + (initialIndex + 1)} (${initialIndex+1}/${images.length})`}
        className="gallery-trigger absolute inset-0 h-full w-full"
        onClick={() => { setMounted(true); setOpen(true); }}>
        {children}
        <span className="absolute right-3 bottom-3 grid size-11 place-items-center bg-forest-900 text-white">
          <ArrowsOut aria-hidden size={21} />
        </span>
      </button>
      {mounted && createPortal(
        <AnimatePresence>
          {open && <Lightbox images={images} initialIndex={initialIndex} onClose={() => setOpen(false)} />}
        </AnimatePresence>, document.body,
      )}
    </>
  );
}
