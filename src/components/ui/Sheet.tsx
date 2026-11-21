"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Bottom sheet modal (contextual coach, project submission).
 * Escape and backdrop close it; focus is trapped inside and returned to the opener.
 */
export function Sheet({
  open,
  onClose,
  label,
  labelledBy,
  children,
  height = "auto",
  className,
}: {
  open: boolean;
  onClose: () => void;
  label?: string;
  labelledBy?: string;
  children: ReactNode;
  /** CSS height, e.g. "600px" or "min(600px, 85dvh)". */
  height?: string;
  className?: string;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const el = panel.current;
    el?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    // Escape is handled on the document: tapping a suggestion removes it, so focus can leave the panel.
    const onEscape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onCloseRef.current();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !el) return;
      const items = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE));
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
    };
    el?.addEventListener("keydown", onKey);
    document.addEventListener("keydown", onEscape);
    return () => {
      el?.removeEventListener("keydown", onKey);
      document.removeEventListener("keydown", onEscape);
      opener?.focus?.();
    };
  }, [open]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-40 flex justify-center">
      <div className="relative flex h-full w-full max-w-[480px] flex-col justify-end">
        <button
          type="button"
          aria-label="Close"
          tabIndex={-1}
          onClick={onClose}
          className="absolute inset-0 border-0 bg-ink/35 p-0 animate-fade"
        />
        <div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label={label}
          aria-labelledby={labelledBy}
          className={cn(
            "relative flex max-h-[92dvh] flex-col rounded-t-3xl bg-canvas animate-sheet pb-[env(safe-area-inset-bottom)]",
            className,
          )}
          style={{ height }}
        >
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}
