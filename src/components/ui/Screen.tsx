"use client";

import type { ReactNode, Ref } from "react";
import { cn } from "@/lib/cn";
import { useBack } from "@/lib/navigation";
import { ChevronLeftIcon, CloseIcon } from "@/components/icons";
import { IconButton } from "./Button";

/** Full-height screen: fixed header, scrolling body, optional sticky footer. */
export function Screen({ children, className, label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <section aria-label={label} className={cn("relative flex h-full min-h-0 flex-col overflow-hidden bg-canvas", className)}>
      {children}
    </section>
  );
}

export function ScrollBody({
  children,
  className,
  ref,
}: {
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <div ref={ref} className={cn("scrollbar-none min-h-0 flex-1 overflow-y-auto", className)}>
      {children}
    </div>
  );
}

export function StickyFooter({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-none flex-col gap-1 border-t border-line bg-canvas px-6 pt-3 pb-[max(28px,env(safe-area-inset-bottom))]",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * Detail-screen header: back (or close) · centred caps title · optional right slot.
 * Matches prototype screens 02, 04–06, 11, 12, 14–16, 18.
 */
export function PageHeader({
  title,
  backHref,
  backLabel = "Back",
  close = false,
  right,
  className,
}: {
  title?: ReactNode;
  /** Parent screen used when there is no in-app history (direct visit). */
  backHref: string;
  backLabel?: string;
  /** Render an × instead of a chevron (weekly review). */
  close?: boolean;
  right?: ReactNode;
  className?: string;
}) {
  const back = useBack(backHref);
  return (
    <header className={cn("flex flex-none items-center justify-between gap-2 px-3 pt-2.5 pb-1", className)}>
      <IconButton label={backLabel} onClick={back}>
        {close ? <CloseIcon size={20} /> : <ChevronLeftIcon />}
      </IconButton>
      {title ? <span className="caps truncate text-[13px] tracking-[.06em] text-sub">{title}</span> : <span />}
      <div className="flex min-w-11 justify-end">{right}</div>
    </header>
  );
}

/** Uppercase section label used throughout ("WHAT YOU WANT", "CURRENT GOAL"). */
export function SectionLabel({ children, className, as: As = "h2", id }: { children: ReactNode; className?: string; as?: "h2" | "h3" | "div" | "span"; id?: string }) {
  return (
    <As id={id} className={cn("caps m-0 text-sub", className)}>
      {children}
    </As>
  );
}
