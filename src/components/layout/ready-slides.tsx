"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useCopy } from "./language";

type Slide = { src: string; alt: string; width?: number };

export function useSlides(initial: number, count: number) {
  // The requested position may run ahead of the decoded, visible frame.
  const [current, show] = useState(initial);
  const [target, select] = useState(initial);
  function move(by: number) {
    select((index) => (index + count + by) % count);
  }
  return { current, target, show, select, move };
}

function Frame({
  image,
  index,
  active,
  requested,
  show,
  hero,
}: {
  image: Slide;
  index: number;
  active: boolean;
  requested: boolean;
  show: (index: number) => void;
  hero: boolean;
}) {
  const t = useCopy();
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  const [attempt, retry] = useState(0);
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!requested) return;
    if (status === "ready") show(index);
    if (status !== "loading") return;
    const timer = setTimeout(() => setSlow(true), 200);
    return () => clearTimeout(timer);
  }, [index, requested, show, status]);

  const failed = status === "failed";
  return (
    <>
      {!failed && (
        <Image
          key={attempt}
          src={image.src}
          alt={active ? t(image.alt) : ""}
          aria-hidden={!active}
          fill
          sizes={hero ? "(min-width: 900px) 58vw, 100vw" : "(min-width: 1280px) 1280px, 100vw"}
          draggable={false}
          preload={hero && index === 0}
          loading={hero && index === 0 ? undefined : "eager"}
          fetchPriority={requested ? "high" : "low"}
          className={hero ? "scene-image" : "gallery-image"}
          data-frame={index}
          data-visible={active}
          style={
            !hero && image.width
              ? { maxWidth: image.width, margin: "auto" }
              : undefined
          }
          onLoad={async (event) => {
            const img = event.currentTarget;
            const source = img.currentSrc;
            try {
              await img.decode();
              if (img.isConnected && img.currentSrc === source)
                setStatus("ready");
            } catch {
              if (img.isConnected && img.currentSrc === source)
                setStatus("failed");
            }
          }}
          onError={() => setStatus("failed")}
        />
      )}
      {requested && (failed || (slow && status === "loading")) && (
        <div className="frame-notice" role="status">
          {failed ? (
            <>
              {t("Gambar gagal dimuat.")}
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setSlow(false);
                  retry((value) => value + 1);
                  setStatus("loading");
                }}
              >
                {t("Coba lagi")}
              </button>
            </>
          ) : (
            t("Memuat gambar…")
          )}
        </div>
      )}
    </>
  );
}

export function ReadySlides({
  images,
  slides,
  hero = false,
}: {
  images: readonly Slide[];
  slides: ReturnType<typeof useSlides>;
  hero?: boolean;
}) {
  const { current, target, show } = slides;
  return images.map((image, index) => {
    const distance = Math.abs(current - index);
    const adjacent =
      !hero && (distance === 1 || distance === images.length - 1);
    if (!hero && !adjacent && index !== current && index !== target)
      return null;
    return (
      <Frame
        key={image.src + index}
        image={image}
        index={index}
        active={index === current}
        requested={index === target}
        show={show}
        hero={hero}
      />
    );
  });
}
