"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function ReadingProgressBar({ className }: { className?: string }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const article = document.getElementById("article-reading-content");
      if (!article) return;
      const rect = article.getBoundingClientRect();
      const distance = rect.height - window.innerHeight;
      const value = distance > 0 ? Math.max(0, Math.min(1, -rect.top / distance)) * 100 : rect.bottom <= window.innerHeight ? 100 : 0;
      setProgress(value);
    };

    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();

    return () => { window.removeEventListener("scroll", updateProgress); window.removeEventListener("resize", updateProgress); };
  }, []);

  return (
    <div
      className={cn("fixed top-0 left-0 right-0 h-0.5 z-40 bg-background-muted", className)}
      aria-hidden="true"
    >
      <div
        className="h-full origin-left bg-gold-700 transition-transform duration-150 ease-out"
        style={{ transform: `scaleX(${progress / 100})` }}
      />
    </div>
  );
}
