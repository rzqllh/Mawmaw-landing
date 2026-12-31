"use client";

import Link from "next/link";
import type { PointerEvent, ReactNode } from "react";

export function MagneticAction({ href, children }: { href: string; children: ReactNode }) {
  function reset(event: PointerEvent<HTMLAnchorElement>) {
    event.currentTarget.style.removeProperty("--magnetic-x");
    event.currentTarget.style.removeProperty("--magnetic-y");
  }

  function move(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) {
      reset(event);
      return;
    }
    const bounds = event.currentTarget.getBoundingClientRect();
    const offset = (value: number, center: number) => Math.max(-3, Math.min(3, (value - center) * 0.07));
    event.currentTarget.style.setProperty("--magnetic-x", `${offset(event.clientX, bounds.left + bounds.width / 2)}px`);
    event.currentTarget.style.setProperty("--magnetic-y", `${offset(event.clientY, bounds.top + bounds.height / 2)}px`);
  }

  return (
    <Link className="studio-action studio-magnetic-action" href={href}
      onPointerMove={move} onPointerLeave={reset} onPointerCancel={reset}>
      <span className="studio-magnetic-content">{children}</span>
    </Link>
  );
}
