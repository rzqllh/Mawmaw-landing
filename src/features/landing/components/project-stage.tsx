"use client";

import { Copy, useCopy } from "@/components/layout/language";
import { useRef, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { ReadySlides, useSlides } from "@/components/layout/ready-slides";
import credits from "@/components/layout/photo-credits.json";

const scenes = [
  {
    id: "terrace",
    alt: "Ruang keluarga dengan jendela tinggi dan sofa berwarna krem",
  },
  { id: "living", alt: "Ruang keluarga dengan plafon dan dinding kayu" },
  { id: "detail", alt: "Cahaya sore di atas meja bundar" },
] as const;
const images = scenes.map(({ id, alt }) => ({
  src: "/images/showroom/" + id + ".webp",
  alt,
}));

export function ProjectStage({
  custom,
  caption,
  children,
}: {
  custom?: { src: string; alt?: string | null };
  caption?: ReactNode;
  children: ReactNode;
}) {
  const translate = useCopy();
  const touch = useRef<{ x: number; y: number } | null>(null);
  const slides = useSlides(0, custom ? 1 : scenes.length);
  const { current, move } = slides;
  const { id, alt } = scenes[current];
  const photo = credits[id];
  return (
    <div className="section-container showroom">
      <figure className="stage-visual">
        <div
          className="stage-frame"
          onTouchStart={(event) => {
            const point = event.touches[0];
            touch.current =
              !custom && event.touches.length === 1
                ? { x: point.clientX, y: point.clientY }
                : null;
          }}
          onTouchCancel={() => {
            touch.current = null;
          }}
          onTouchEnd={(event) => {
            const start = touch.current;
            touch.current = null;
            if (!start) return;
            const point = event.changedTouches[0];
            const dx = point.clientX - start.x;
            if (
              Math.abs(dx) > 55 &&
              Math.abs(dx) > 2 * Math.abs(point.clientY - start.y)
            ) {
              move(dx < 0 ? 1 : -1);
            }
          }}
        >
          <ReadySlides
            hero
            slides={slides}
            images={custom ? [{ src: custom.src, alt: custom.alt ?? "" }] : images}
          />
        </div>
        {!custom ? (
          <figcaption className="scene-choice">
            <a href={photo.url}>
              <Copy>Foto ilustrasi</Copy> · {photo.author} / Unsplash
            </a>
            <div className="scene-controls">
              <button
                type="button"
                aria-label={translate("Foto sebelumnya")}
                onClick={() => move(-1)}
              >
                <ArrowLeft aria-hidden />
              </button>
              <span aria-live="polite" aria-atomic="true">
                0{current + 1} / 0{scenes.length}
                <span className="sr-only">
                  {" "}
                  <Copy>{alt}</Copy>
                </span>
              </span>
              <button
                type="button"
                aria-label={translate("Foto berikutnya")}
                onClick={() => move(1)}
              >
                <ArrowRight aria-hidden />
              </button>
            </div>
          </figcaption>
        ) : caption && <figcaption>{caption}</figcaption>}
      </figure>
      <div className="showroom-inner">{children}</div>
    </div>
  );
}