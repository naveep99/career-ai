/** Graphic language (guidelines p.14): arch frame, flowing repeat, stem & sparkle. 1–1.5px lines. */
import { cn } from "@/lib/format";

/** The four-point sparkle. Reserve for a seal or a quiet corner, one per composition. */
export function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("h-3 w-3", className)} fill="currentColor">
      <path d="M12 0 Q13.2 10.8 24 12 Q13.2 13.2 12 24 Q10.8 13.2 0 12 Q10.8 10.8 12 0Z" />
    </svg>
  );
}

/** Nested arch outlines at consistent offsets. */
export function ArchLines({ className, count = 4 }: { className?: string; count?: number }) {
  const w = 200;
  return (
    <svg viewBox={`0 0 ${w} 240`} aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1">
      {Array.from({ length: count }, (_, i) => {
        const inset = 8 + i * 14;
        const r = (w - inset * 2) / 2;
        return (
          <path
            key={i}
            vectorEffect="non-scaling-stroke"
            d={`M${inset} 240 V${r + inset} A${r} ${r} 0 0 1 ${w - inset} ${r + inset} V240`}
          />
        );
      })}
    </svg>
  );
}

/** Fine botanical linework with small sparkles. Use sparingly. */
export function StemSparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 160" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1">
      <path vectorEffect="non-scaling-stroke" d="M6 150 C70 120 130 96 238 18" />
      <path vectorEffect="non-scaling-stroke" d="M64 124 C70 104 80 92 96 84" />
      <path vectorEffect="non-scaling-stroke" d="M120 98 C112 78 100 66 84 60" />
      <path vectorEffect="non-scaling-stroke" d="M176 62 C186 44 196 34 210 28" />
      {[
        [96, 84],
        [84, 60],
        [210, 28],
        [60, 140],
      ].map(([x, y], i) => (
        <path
          key={i}
          fill="currentColor"
          stroke="none"
          d={`M${x} ${y - 4} Q${x + 0.6} ${y - 0.6} ${x + 4} ${y} Q${x + 0.6} ${y + 0.6} ${x} ${y + 4} Q${x - 0.6} ${y + 0.6} ${x - 4} ${y} Q${x - 0.6} ${y - 0.6} ${x} ${y - 4}Z`}
        />
      ))}
    </svg>
  );
}
