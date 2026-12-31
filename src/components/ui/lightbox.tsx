"use client";
import { Copy, useCopy } from "@/components/layout/language";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import {
  illustrationCredit,
  isIllustrativeImage,
} from "@/shared/content/media-url";
import { motion, useReducedMotion, useIsPresent } from "motion/react";
import {
  X,
  CaretLeft,
  CaretRight,
  Download,
  MagnifyingGlassPlus,
  MagnifyingGlassMinus,
} from "@phosphor-icons/react";
import type { ImageAsset } from "@/data/public-content";
import { ReadySlides, useSlides } from "@/components/layout/ready-slides";
import { useModalFocus } from "@/hooks/use-modal-focus";
import { cn } from "@/lib/utils";

type LightboxProps = {
  images: ImageAsset[];
  initialIndex: number;
  onClose: () => void;
};

export function Lightbox({ images, initialIndex, onClose }: LightboxProps) {
  const translate = useCopy();
  const reduceMotion = useReducedMotion();
  const isPresent = useIsPresent();
  const slides = useSlides(initialIndex, images.length);
  const currentIndex = slides.current;
  const [zoomLevel, setZoomLevel] = useState<1 | 2>(1);
  const [bounds, setBounds] = useState(() => ({
    width: typeof window === "undefined" ? 0 : window.innerWidth,
    height: typeof window === "undefined" ? 0 : window.innerHeight,
  }));
  const currentImage = images[currentIndex];

  function handleNext() {
    slides.move(1);
    setZoomLevel(1);
  }

  function handlePrev() {
    slides.move(-1);
    setZoomLevel(1);
  }

  const toggleZoom = () => {
    setZoomLevel((prev) => (prev === 1 ? 2 : 1));
  };

  // Window bounds for drag constraints
  useEffect(() => {
    const handleResize = () =>
      setBounds({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useModalFocus(
    Boolean(currentImage) && isPresent,
    dialogRef,
    onClose,
    closeRef,
  );

  const swipeConfidenceThreshold = 10000;
  const swipePower = (offset: number, velocity: number) => {
    return Math.abs(offset) * velocity;
  };

  if (!currentImage) return null;
  const credit = illustrationCredit(currentImage);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.16 }}
      inert={!isPresent}
      aria-hidden={!isPresent || undefined}
      style={{ pointerEvents: isPresent ? undefined : "none" }}
      className="lightbox-backdrop fixed inset-0 z-50 flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={translate("Galeri gambar")}
      tabIndex={-1}
      ref={dialogRef}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          handleNext();
        }
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          handlePrev();
        }
      }}
    >
      {/* Opaque backdrop keeps focus and controls legible. */}
      <div className="absolute inset-0 bg-forest-950" />

      {/* Top Bar */}
      <div className="gallery-tools relative z-20 flex items-center justify-between p-4 md:p-6 bg-forest-950">
        <div
          className="text-white/80 font-medium tracking-widest text-sm drop-shadow-md"
          aria-live="polite"
          aria-atomic="true"
        >
          {currentIndex + 1} / {images.length}
          <span className="sr-only">
            , <Copy>{currentImage.alt || "Gambar galeri"}</Copy>
          </span>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={toggleZoom}
            className="lightbox-control flex h-11 w-11 items-center justify-center text-white"
            aria-label={translate(zoomLevel === 1 ? "Perbesar" : "Perkecil")}
            title={translate(zoomLevel === 1 ? "Perbesar" : "Perkecil")}
          >
            {zoomLevel === 1 ? (
              <MagnifyingGlassPlus className="h-5 w-5" />
            ) : (
              <MagnifyingGlassMinus className="h-5 w-5" />
            )}
          </button>

          <a
            href={currentImage.src}
            download
            target="_blank"
            rel="noopener noreferrer"
            className="lightbox-control flex h-11 w-11 items-center justify-center !text-white"
            aria-label={translate("Buka gambar")}
            title={translate("Buka gambar")}
          >
            <Download className="h-5 w-5" />
          </a>

          <button
            ref={closeRef}
            onClick={onClose}
            className="lightbox-control flex h-11 w-11 items-center justify-center text-white"
            aria-label={translate("Tutup galeri")}
            title={translate("Tutup")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Main Image Area */}
      <div
        className="relative min-h-0 flex-1 flex items-center justify-center overflow-hidden touch-none"
        onClick={onClose}
      >
        <div className="absolute inset-0 flex items-center justify-center p-4 md:p-12">
          <motion.div
            drag={true}
            dragConstraints={
              zoomLevel === 1
                ? { left: 0, right: 0, top: 0, bottom: 0 }
                : {
                    left: -bounds.width / 2,
                    right: bounds.width / 2,
                    top: -bounds.height / 2,
                    bottom: bounds.height / 2,
                  }
            }
            dragElastic={zoomLevel === 1 ? 0.25 : 0.1}
            onDragEnd={(e, { offset, velocity }) => {
              if (zoomLevel === 2) return;
              const swipeX = swipePower(offset.x, velocity.x);
              const swipeY = swipePower(offset.y, velocity.y);

              if (swipeX < -swipeConfidenceThreshold) {
                handleNext();
              } else if (swipeX > swipeConfidenceThreshold) {
                handlePrev();
              } else if (Math.abs(swipeY) > swipeConfidenceThreshold) {
                onClose();
              }
            }}
            onClick={(e) => e.stopPropagation()}
            onDoubleClick={toggleZoom}
            animate={{
              scale: zoomLevel,
              ...(zoomLevel === 1 ? { x: 0, y: 0 } : {}),
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.22,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={cn(
              "relative w-full h-full max-w-7xl max-h-[85dvh]",
              zoomLevel === 2 ? "cursor-grab active:cursor-grabbing" : "",
            )}
          >
            <ReadySlides images={images} slides={slides} />
          </motion.div>
        </div>

        {/* Navigation Buttons */}
        {images.length > 1 && (
          <>
            <button
              className="lightbox-control absolute left-4 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center text-white z-20 md:left-8"
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
              aria-label={translate("Gambar sebelumnya")}
            >
              <CaretLeft className="h-6 w-6" />
            </button>
            <button
              className="lightbox-control absolute right-4 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center text-white z-20 md:right-8"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              aria-label={translate("Gambar berikutnya")}
            >
              <CaretRight className="h-6 w-6" />
            </button>
          </>
        )}
      </div>

      {/* Caption */}
      {(currentImage.alt || isIllustrativeImage(currentImage)) && (
        <div className="relative z-20 flex max-h-[25dvh] justify-center overflow-y-auto px-4">
          <div className="text-white px-3 py-2 text-sm max-w-2xl text-center">
            {currentImage.portfolioConcept && (
              <p>
                <Copy>Konsep · Render 3D</Copy> / Aisyah
              </p>
            )}
            {currentImage.alt && (
              <p>
                {currentImage.portfolioConcept
                  ? translate(currentImage.alt).replace(
                      /^(?:Render 3D|3D render) · /i,
                      "",
                    )
                  : translate(currentImage.alt)}
              </p>
            )}
            {isIllustrativeImage(currentImage) && (
              <p className="text-xs text-white/90">
                <Copy>Foto ilustrasi</Copy>
                {credit ? (
                  <>
                    {" "}
                    ·{" "}
                    <a
                      className="pointer-events-auto underline underline-offset-2"
                      href={credit.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {credit.photographer} <Copy>di Unsplash</Copy>
                    </a>
                  </>
                ) : (
                  " · " + translate("Kredit fotografer belum tercatat")
                )}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="lightbox-thumbnail-strip relative z-20 h-20 shrink-0 px-4 py-3 flex items-center justify-center-safe gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {images.map((img, idx) => (
            <button
              key={idx}
              aria-label={`${translate("Gambar")} ${idx + 1}: ${translate(img.alt)}`}
              aria-current={currentIndex === idx ? "true" : undefined}
              onClick={() => {
                slides.select(idx);
                setZoomLevel(1);
              }}
              className={cn(
                "relative h-14 w-20 shrink-0 overflow-hidden transition-[opacity,transform] duration-200",
                currentIndex === idx
                  ? "ring-2 ring-[var(--accent-on-dark)] opacity-100 scale-105"
                  : "opacity-40 hover:opacity-100",
              )}
            >
              <Image
                src={img.src}
                alt=""
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
}
