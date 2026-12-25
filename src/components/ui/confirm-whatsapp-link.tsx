"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { WhatsappLogo } from "@phosphor-icons/react";

import { useModalFocus } from "@/hooks/use-modal-focus";
import { Button, buttonVariants } from "@/components/ui/button";

type ConfirmWhatsappLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  modalTitle?: string;
  modalDescription?: string;
  confirmLabel?: string;
  cancelLabel?: string;
};

export function ConfirmWhatsappLink({
  href,
  onClick,
  rel,
  target,
  modalTitle = "Lanjutkan ke WhatsApp?",
  modalDescription = "Kami akan membuka WhatsApp di tab baru untuk melanjutkan konsultasi.",
  confirmLabel = "Lanjut WhatsApp",
  cancelLabel = "Batal",
  ...props
}: ConfirmWhatsappLinkProps) {
  const titleId = useId();
  const descriptionId = useId();
  const cancelButtonRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const [isMounted, setIsMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const resolvedTarget = target ?? "_blank";
  const resolvedRel = rel ?? "noopener noreferrer";

  useEffect(() => {
    // Hydration workaround: Mount state must be tracked to avoid hydration mismatch
    // when rendering portals or browser-only APIs (like window.location).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMounted(true);
  }, []);

  useModalFocus(isOpen && isMounted, dialogRef, () => setIsOpen(false), cancelButtonRef);

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);

    if (event.defaultPrevented) return;

    event.preventDefault();
    setIsOpen(true);
  }

  const modalContent = isOpen ? (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[1000] flex min-h-dvh items-center justify-center p-4"
    >
      <button
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        className="absolute inset-0 cursor-default bg-forest-900/40 backdrop-blur-sm"
        onClick={() => setIsOpen(false)}
      />

      <motion.div
        initial={{ y: 16, scale: 0.96, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 12, scale: 0.96, opacity: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="glass-dark relative w-full max-w-[30rem] overflow-hidden rounded-xl p-6 text-text-inverse md:p-7"
        ref={dialogRef}
        tabIndex={-1}
      >
        <div className="relative">
          <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-pill border border-text-inverse/20 text-gold-300">
            <WhatsappLogo aria-hidden="true" className="size-6" />
          </div>

          <h2
            id={titleId}
            className="font-serif text-3xl leading-none tracking-[-0.03em] text-text-inverse md:text-4xl"
          >
            {modalTitle}
          </h2>

          <p
            id={descriptionId}
            className="mt-4 text-sm leading-7 text-text-inverse/72"
          >
            {modalDescription}
          </p>

          <div className="mt-7 grid gap-3 sm:grid-cols-[1fr_1.15fr]">
            <Button
              ref={cancelButtonRef}
              variant="darkOutline"
              onClick={() => setIsOpen(false)}
            >
              {cancelLabel}
            </Button>

            <a href={href} target={resolvedTarget} rel={resolvedRel}
              className={buttonVariants({ variant: "gold" })}
              onClick={() => setIsOpen(false)}>
              {confirmLabel}
            </a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  ) : null;

  const modal = (
    <AnimatePresence>
      {modalContent}
    </AnimatePresence>
  );

  return (
    <>
      <a
        href={href}
        target={resolvedTarget}
        rel={resolvedRel}
        onClick={handleClick}
        {...props}
      />

      {isMounted && modal ? createPortal(modal, document.body) : null}
    </>
  );
}