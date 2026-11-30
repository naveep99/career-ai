/**
 * SWRN wordmark, vectorised from the final supplied artwork (guidelines p.9) and served once
 * from /brand/swrn-wordmark.svg. It is painted with a CSS mask, so it takes `currentColor`:
 * champagne on slate, espresso or slate on ivory, ivory on slate (p.9 colourways).
 *
 * Preserve the custom letterforms, fine joining strokes and four-point sparkle.
 * Clear space: one lowercase body height on every edge. Minimum digital width: 120px (p.10).
 * Never add shadows or outlines, stretch the mark or place it on a busy crop.
 */
import { cn } from "@/lib/format";

export function Logo({ className, title = "SWRN" }: { className?: string; title?: string }) {
  return (
    <span
      role="img"
      aria-label={title}
      className={cn("inline-block aspect-[855/206] bg-current", className)}
      style={{
        WebkitMask: "url(/brand/swrn-wordmark.svg) center / contain no-repeat",
        mask: "url(/brand/swrn-wordmark.svg) center / contain no-repeat",
      }}
    />
  );
}
