import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type CardTone = "surface" | "navy" | "clay" | "success" | "info" | "dashed";

const tones: Record<CardTone, string> = {
  surface: "bg-surface text-ink",
  navy: "bg-navy text-white",
  clay: "bg-clay-soft text-ink",
  success: "bg-good-soft text-good-ink",
  info: "bg-info-soft text-navy",
  dashed: "border border-dashed border-line-dashed bg-transparent text-sub",
};

export function Card({
  tone = "surface",
  className,
  children,
  as: As = "div",
  ...rest
}: { tone?: CardTone; children: ReactNode; as?: "div" | "section" | "article" } & HTMLAttributes<HTMLElement>) {
  return (
    <As className={cn("rounded-[18px] p-4", tones[tone], className)} {...rest}>
      {children}
    </As>
  );
}
