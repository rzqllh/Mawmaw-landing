"use client";

import { useEffect, useRef, type RefObject } from "react";

const stack: HTMLElement[] = [];
let previousOverflow: { body: string; html: string } | undefined;

const selector = 'a[href], button, input, select, textarea, [tabindex]';

function focusable(dialog: HTMLElement) {
  return Array.from(dialog.querySelectorAll<HTMLElement>(selector)).filter(
    (element) => element.tabIndex >= 0 && !element.matches(":disabled") &&
      !element.closest("[inert], [aria-hidden=true]") && element.getClientRects().length > 0
  );
}

export function useModalFocus(
  open: boolean,
  element: RefObject<HTMLElement | null>,
  onClose: () => void,
  initialFocus?: RefObject<HTMLElement | null>,
) {
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; }, [onClose]);

  useEffect(() => {
    if (!open || !element.current) return;
    return activateModalFocus(element.current, () => close.current(), initialFocus?.current ?? undefined);
  }, [open, element, initialFocus]);
}

export function activateModalFocus(dialog: HTMLElement, onClose: () => void, initialFocus?: HTMLElement) {
  const previousFocus = document.activeElement;
  if (!stack.length) {
    previousOverflow = { body: document.body.style.overflow, html: document.documentElement.style.overflow };
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
  }
  stack.push(dialog);
  const top = () => stack.at(-1) === dialog;
  const focusFirst = () => (initialFocus ?? focusable(dialog)[0] ?? dialog).focus({ preventScroll: true });
  focusFirst();

  const keydown = (event: KeyboardEvent) => {
    if (!top()) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onClose();
    } else if (event.key === "Tab") {
      const controls = focusable(dialog);
      const current = document.activeElement;
      const index = controls.indexOf(current as HTMLElement);
      if (!controls.length || index < 0 || (event.shiftKey ? index === 0 : index === controls.length - 1)) {
        event.preventDefault();
        (event.shiftKey ? controls.at(-1) ?? dialog : controls[0] ?? dialog).focus({ preventScroll: true });
      }
    }
  };
  const focusin = (event: FocusEvent) => {
    if (top() && event.target instanceof Node && !dialog.contains(event.target)) focusFirst();
  };
  document.addEventListener("keydown", keydown, true);
  document.addEventListener("focusin", focusin);
  return () => {
    document.removeEventListener("keydown", keydown, true);
    document.removeEventListener("focusin", focusin);
    const wasTop = top();
    const position = stack.indexOf(dialog);
    if (position !== -1) stack.splice(position, 1);
    if (!stack.length && previousOverflow) {
      document.body.style.overflow = previousOverflow.body;
      document.documentElement.style.overflow = previousOverflow.html;
      previousOverflow = undefined;
    }
    if (wasTop && previousFocus instanceof HTMLElement && previousFocus.isConnected &&
      (!stack.length || stack.at(-1)?.contains(previousFocus))) {
      previousFocus.focus({ preventScroll: true });
    }
  };
}
