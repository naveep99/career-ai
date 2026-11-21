"use client";

import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ChevronDownIcon } from "@/components/icons";

/**
 * Expand/collapse header + panel. Controlled (open/onToggle) or uncontrolled (defaultOpen).
 * Used for path cards, roadmap phases, plan phases, project steps, "Prefer something else?".
 */
export function Disclosure({
  summary,
  children,
  open: openProp,
  onToggle,
  defaultOpen = false,
  className,
  buttonClassName,
  panelClassName,
  chevronSize = 18,
}: {
  summary: ReactNode;
  children: ReactNode;
  open?: boolean;
  onToggle?: () => void;
  defaultOpen?: boolean;
  className?: string;
  buttonClassName?: string;
  panelClassName?: string;
  chevronSize?: number;
}) {
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const id = useId();
  const toggle = () => (onToggle ? onToggle() : setInner((v) => !v));
  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={toggle}
        className={cn("flex w-full items-center gap-3 bg-transparent text-left", buttonClassName)}
      >
        <span className="min-w-0 flex-1">{summary}</span>
        <ChevronDownIcon size={chevronSize} className={cn("flex-none transition-transform duration-200", open && "rotate-180")} />
      </button>
      {open && (
        <div id={id} className={cn("animate-rise", panelClassName)}>
          {children}
        </div>
      )}
    </div>
  );
}
