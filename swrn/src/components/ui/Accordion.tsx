"use client";

import { Plus } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/format";

export function Accordion({ items, defaultOpen = 0 }: { items: { title: string; content: ReactNode }[]; defaultOpen?: number | null }) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  const id = useId();
  return (
    <div className="border-t border-line-soft">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div key={it.title} className="border-b border-line-soft">
            <h3>
              <button
                type="button"
                id={`${id}-h-${i}`}
                aria-controls={`${id}-p-${i}`}
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between py-5 text-left"
              >
                <span className="label">{it.title}</span>
                <Plus size={16} strokeWidth={1.25} className={cn("transition-transform duration-500 ease-[var(--ease-swrn)]", isOpen && "rotate-45")} />
              </button>
            </h3>
            <div
              id={`${id}-p-${i}`}
              role="region"
              aria-labelledby={`${id}-h-${i}`}
              className={cn("grid transition-[grid-template-rows] duration-500 ease-[var(--ease-swrn)]", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
              inert={!isOpen}
            >
              <div className="overflow-hidden">
                <div className="pb-6 text-small leading-relaxed text-muted">{it.content}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
