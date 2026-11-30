"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { duration, ease } from "@/lib/motion";
import { cn } from "@/lib/format";
import { useHydrated } from "@/lib/useHydrated";

type Side = "right" | "left" | "top";

/**
 * Accessible modal panel: focus moves in on open, Tab is contained, Escape closes,
 * page scroll is locked, and focus returns to the trigger on close.
 */
export function Drawer({
  open,
  onClose,
  side = "right",
  label,
  className,
  children,
}: {
  open: boolean;
  onClose: () => void;
  side?: Side;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const hydrated = useHydrated();

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.overflow = "hidden";
    document.documentElement.style.paddingRight = `${scrollbar}px`;

    const focusFirst = () => {
      const el = panel.current?.querySelector<HTMLElement>("[data-autofocus]") ?? panel.current;
      el?.focus({ preventScroll: true });
    };
    const t = window.setTimeout(focusFirst, 30);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
      if (e.key === "Tab" && panel.current) {
        const items = panel.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])',
        );
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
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
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      document.documentElement.style.paddingRight = "";
      previous?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  const offscreen = side === "right" ? { x: "100%" } : side === "left" ? { x: "-100%" } : { y: "-100%" };
  const onscreen = side === "top" ? { y: 0 } : { x: 0 };

  if (!hydrated) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80]">
          <motion.div
            className="absolute inset-0 bg-espresso/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: duration.ui, ease }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            tabIndex={-1}
            className={cn(
              "absolute flex flex-col bg-ivory text-espresso shadow-[0_0_60px_rgba(48,39,34,0.18)] outline-none",
              side === "right" && "inset-y-0 right-0 w-full max-w-[28rem]",
              side === "left" && "inset-y-0 left-0 w-full max-w-[26rem]",
              side === "top" && "inset-x-0 top-0 max-h-[92svh]",
              className,
            )}
            initial={offscreen}
            animate={onscreen}
            exit={offscreen}
            transition={{ duration: 0.6, ease }}
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
