"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Image from "next/image";
import { isIllustrativeImage } from "@/shared/content/media-url";
import { AnimatePresence, motion, useReducedMotion, useIsPresent } from "motion/react";
import { X, CaretLeft, CaretRight, Download, MagnifyingGlassPlus, MagnifyingGlassMinus } from "@phosphor-icons/react";
import type { ImageAsset } from "@/data/public-content";
import { BlurImage } from "./blur-image";
import { useModalFocus } from "@/hooks/use-modal-focus";
import { cn } from "@/lib/utils";

type LightboxProps = {
  images: ImageAsset[];
  initialIndex: number;
  onClose: () => void;
};

export function Lightbox({ images, initialIndex, onClose }: LightboxProps) {
  const reduceMotion = useReducedMotion();
  const isPresent = useIsPresent();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [direction, setDirection] = useState(0);
  const [zoomLevel, setZoomLevel] = useState<1 | 2>(1);
  const [bounds, setBounds] = useState(() => ({
    width: typeof window === "undefined" ? 0 : window.innerWidth,
    height: typeof window === "undefined" ? 0 : window.innerHeight,
  }));
  const currentImage = images[currentIndex];
  
  // Handlers
  const handleNext = useCallback(() => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1 === images.length ? 0 : prev + 1));
    setZoomLevel(1);
  }, [images.length]);

  const handlePrev = useCallback(() => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 < 0 ? images.length - 1 : prev - 1));
    setZoomLevel(1);
  }, [images.length]);

  const toggleZoom = () => {
    setZoomLevel((prev) => (prev === 1 ? 2 : 1));
  };

  // Window bounds for drag constraints
  useEffect(() => {
    const handleResize = () => setBounds({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useModalFocus(Boolean(currentImage) && isPresent, dialogRef, onClose, closeRef);

  // Framer motion variants
  const variants = {
    enter: (direction: number) => {
      return {
        x: reduceMotion ? 0 : direction > 0 ? 20 : -20,
        opacity: 0
      };
    },
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => {
      return {
        zIndex: 0,
        x: reduceMotion ? 0 : direction < 0 ? 20 : -20,
        opacity: 0
      };
    }
  };

  const swipeConfidenceThreshold = 10000;
  const swipePower = (offset: number, velocity: number) => {
    return Math.abs(offset) * velocity;
  };

  if (!currentImage) return null;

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
      aria-label="Galeri gambar"
      tabIndex={-1}
      ref={dialogRef}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") { event.preventDefault(); handleNext(); }
        if (event.key === "ArrowLeft") { event.preventDefault(); handlePrev(); }
      }}
    >
      {/* Absolute Backdrop - Black with heavy blur */}
      <div className="absolute inset-0 bg-black/85 backdrop-blur-3xl" />
      
      {/* Top Bar */}
      <div className="absolute top-0 inset-x-0 z-20 flex items-center justify-between p-4 md:p-6 bg-gradient-to-b from-black/50 to-transparent">
        <div className="text-white/80 font-medium tracking-widest text-sm drop-shadow-md" aria-live="polite" aria-atomic="true">
          {currentIndex + 1} / {images.length}<span className="sr-only">, {currentImage.alt || "Gambar galeri"}</span>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={toggleZoom}
            className="lightbox-control flex h-11 w-11 items-center justify-center rounded-full text-white"
            aria-label={zoomLevel === 1 ? "Perbesar" : "Perkecil"}
            title={zoomLevel === 1 ? "Perbesar" : "Perkecil"}
          >
            {zoomLevel === 1 ? <MagnifyingGlassPlus className="h-5 w-5" /> : <MagnifyingGlassMinus className="h-5 w-5" />}
          </button>
          
          <a
            href={currentImage.src}
            download
            target="_blank"
            rel="noopener noreferrer"
            className="lightbox-control flex h-11 w-11 items-center justify-center rounded-full !text-white"
            aria-label="Buka gambar"
            title="Buka gambar"
          >
            <Download className="h-5 w-5" />
          </a>

          <button
            ref={closeRef}
            onClick={onClose}
            className="lightbox-control flex h-11 w-11 items-center justify-center rounded-full text-white"
            aria-label="Tutup galeri"
            title="Tutup"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Main Image Area */}
      <div 
        className="relative flex-1 flex items-center justify-center overflow-hidden touch-none" 
        onClick={onClose}
      >
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={currentIndex}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] },
              opacity: { duration: reduceMotion ? 0 : 0.18 }
            }}
            className="absolute inset-0 flex items-center justify-center p-4 md:p-12"
          >
            <motion.div
              drag={true}
              dragConstraints={
                zoomLevel === 1 
                  ? { left: 0, right: 0, top: 0, bottom: 0 } 
                  : { 
                      left: -bounds.width / 2, 
                      right: bounds.width / 2, 
                      top: -bounds.height / 2, 
                      bottom: bounds.height / 2 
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
                ...(zoomLevel === 1 ? { x: 0, y: 0 } : {}) 
              }}
              transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "relative w-full h-full max-w-7xl max-h-[85vh]",
                zoomLevel === 2 ? "cursor-grab active:cursor-grabbing" : ""
              )}
            >
              <BlurImage
                src={currentImage.src}
                alt={currentImage.alt}
                blurDataURL={currentImage.blurDataURL}
                fill
                priority
                sizes="100vw"
                className="object-contain"
                containerClassName="absolute inset-0 bg-transparent"
                draggable={false}
                noSkeleton={true}
              />
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation Buttons */}
        {images.length > 1 && (
          <>
            <button
              className="lightbox-control absolute left-4 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full text-white z-20 md:left-8"
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
              aria-label="Gambar sebelumnya"
            >
              <CaretLeft className="h-6 w-6" />
            </button>
            <button
              className="lightbox-control absolute right-4 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full text-white z-20 md:right-8"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              aria-label="Gambar berikutnya"
            >
              <CaretRight className="h-6 w-6" />
            </button>
          </>
        )}
      </div>

      {/* Caption */}
      {(currentImage.alt || isIllustrativeImage(currentImage)) && (
        <div className="absolute bottom-24 inset-x-0 z-20 flex justify-center pointer-events-none px-4">
          <div className="bg-black/60 backdrop-blur-md text-white px-6 py-3 rounded-full text-sm max-w-2xl text-center drop-shadow-md border border-white/10">
            {currentImage.alt && <p>{currentImage.alt}</p>}
            {isIllustrativeImage(currentImage) && <p className="text-xs text-white/90">Foto ilustrasi{currentImage.attribution ? <> · <a className="pointer-events-auto underline underline-offset-2" href={currentImage.attribution.sourceUrl} target="_blank" rel="noreferrer">{currentImage.attribution.photographer} di Unsplash</a></> : " · Kredit fotografer belum tercatat"}</p>}
          </div>
        </div>
      )}

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="lightbox-thumbnail-strip relative z-20 h-24 px-4 pb-4 pt-6 flex items-center justify-center gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {images.map((img, idx) => (
            <button
              key={idx}
              aria-label={`Gambar ${idx + 1}: ${img.alt}`}
              aria-current={currentIndex === idx ? "true" : undefined}
              onClick={() => {
                setDirection(idx > currentIndex ? 1 : -1);
                setCurrentIndex(idx);
                setZoomLevel(1);
              }}
              className={cn(
                "relative h-14 w-20 shrink-0 overflow-hidden rounded-md transition-[opacity,transform] duration-200",
                currentIndex === idx 
                  ? "ring-2 ring-gold-500 opacity-100 scale-105" 
                  : "opacity-40 hover:opacity-100"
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
