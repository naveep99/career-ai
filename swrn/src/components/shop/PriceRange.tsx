"use client";

import { formatPrice } from "@/lib/format";

/** Two native range inputs over one track: keyboard and screen-reader friendly. */
export function PriceRange({
  min,
  max,
  step = 100,
  value,
  onChange,
}: {
  min: number;
  max: number;
  step?: number;
  value: [number, number];
  onChange: (v: [number, number]) => void;
}) {
  const [lo, hi] = value;
  const pct = (v: number) => ((v - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex justify-between text-small tabular-nums">
        <span>{formatPrice(lo)}</span>
        <span>{formatPrice(hi)}</span>
      </div>
      <div className="price-range relative mt-4 h-6">
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-espresso/20" />
        <div className="absolute top-1/2 h-px -translate-y-1/2 bg-slate" style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={lo}
          aria-label="Minimum price"
          aria-valuetext={formatPrice(lo)}
          onChange={(e) => onChange([Math.min(Number(e.target.value), hi - step), hi])}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={hi}
          aria-label="Maximum price"
          aria-valuetext={formatPrice(hi)}
          onChange={(e) => onChange([lo, Math.max(Number(e.target.value), lo + step)])}
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {[
          [min, 1499],
          [1500, 1899],
          [1900, max],
        ].map(([a, b]) => (
          <button
            key={a}
            type="button"
            onClick={() => onChange([a, b])}
            className="border border-line-soft px-3 py-1.5 text-[0.75rem] transition-colors hover:border-espresso aria-pressed:border-slate aria-pressed:bg-slate aria-pressed:text-ivory"
            aria-pressed={lo === a && hi === b}
          >
            {a === min ? `Under ${formatPrice(b + 1)}` : b === max ? `${formatPrice(a)}+` : `${formatPrice(a)}–${formatPrice(b)}`}
          </button>
        ))}
      </div>
    </div>
  );
}
