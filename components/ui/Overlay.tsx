"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CloseIcon } from "./icons";

function useLockAndEscape(open: boolean, onClose: () => void, ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const prevFocus = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && ref.current) {
        // Simple focus trap.
        const focusables = ref.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])');
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    setTimeout(() => {
      const el = ref.current?.querySelector<HTMLElement>("[data-autofocus]") ?? ref.current;
      el?.focus();
    }, 20);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      prevFocus?.focus?.();
    };
  }, [open, onClose, ref]);
}

export function Modal({
  open,
  onClose,
  title,
  children,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLockAndEscape(open, onClose, ref);
  if (!open) return null;
  const width = size === "sm" ? "max-w-md" : size === "lg" ? "max-w-3xl" : "max-w-xl";
  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end md:items-center justify-center">
      <div className="absolute inset-0 bg-forest/50 animate-fade-in" onClick={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`relative w-full ${width} max-h-[90dvh] overflow-auto overscroll-contain bg-linen shadow-2xl animate-slide-up md:animate-fade-in`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-linen-300 bg-linen px-5 py-3.5 md:px-7 md:py-4">
          <h2 className="text-2xl text-balance">{title}</h2>
          <button onClick={onClose} className="-mr-2 inline-flex min-h-11 min-w-11 items-center justify-center hover:bg-linen-200" aria-label="Close">
            <CloseIcon />
          </button>
        </div>
        <div className="px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:px-7 md:py-6">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function Drawer({
  open,
  onClose,
  title,
  side = "right",
  children,
  footer,
  closeLabel = "Close",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  side?: "right" | "left" | "bottom";
  children: ReactNode;
  footer?: ReactNode;
  closeLabel?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLockAndEscape(open, onClose, ref);
  if (!open) return null;
  const pos =
    side === "right"
      ? "right-0 top-0 h-full w-full max-w-md animate-slide-in-right"
      : side === "left"
        ? "left-0 top-0 h-full w-[88%] max-w-sm animate-slide-in-left"
        : "bottom-0 left-0 w-full max-h-[88dvh] animate-slide-up";
  return createPortal(
    <div className="fixed inset-0 z-[70]">
      <div className="absolute inset-0 bg-forest/45 animate-fade-in" onClick={onClose} />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} className={`absolute flex flex-col bg-linen shadow-2xl ${pos}`}>
        <div className="flex items-center justify-between border-b border-linen-300 px-5 py-4">
          <h2 className="text-2xl">{title}</h2>
          <button onClick={onClose} className="-mr-2 p-2 hover:bg-linen-200" aria-label={closeLabel}>
            <CloseIcon />
          </button>
        </div>
        <div className="flex-1 overflow-auto">{children}</div>
        {footer && <div className="border-t border-linen-300 bg-linen-50 p-5">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
