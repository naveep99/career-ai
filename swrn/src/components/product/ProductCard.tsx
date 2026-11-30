"use client";

import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/data/types";
import { finishLabel } from "@/data/catalog";
import { formatPrice, cn } from "@/lib/format";
import { useBag } from "@/store/bag";
import { useUI } from "@/store/ui";
import { ProductMedia } from "./ProductMedia";
import { WishlistButton } from "./WishlistButton";

export function ProductCard({
  product: p,
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw",
  preload,
  aspect = "aspect-[4/5]",
}: {
  product: Product;
  sizes?: string;
  preload?: boolean;
  aspect?: string;
}) {
  const add = useBag((s) => s.add);
  const notify = useUI((s) => s.notify);
  const [added, setAdded] = useState(false);
  const hover = p.images[1];

  const quickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    add(p.slug, 1, { open: false });
    notify(`${p.name} added to your bag`);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <article className="group/card relative">
      <div className="relative">
      <Link href={`/products/${p.slug}`} className="block" aria-label={`${p.name}, ${formatPrice(p.price)}`}>
        <div className={cn("relative overflow-hidden bg-ivory-light", aspect)}>
          <div className="absolute inset-0 transition-transform duration-[1100ms] ease-[var(--ease-swrn)] group-hover/card:scale-[1.035]">
            <ProductMedia product={p} image={p.images[0]} sizes={sizes} preload={preload} decorative />
          </div>
          {hover && (
            <div className="absolute inset-0 opacity-0 transition-opacity duration-700 ease-[var(--ease-swrn)] group-hover/card:opacity-100">
              <ProductMedia product={p} image={hover} sizes={sizes} decorative className="scale-[1.02]" />
            </div>
          )}
          {(p.isNew || p.isBestseller) && (
            <span
              className={cn(
                "label absolute left-3 top-3 px-2 py-1 text-[0.5625rem] sm:left-4 sm:top-4",
                p.images[0].type === "render" && p.images[0].ground === "slate" ? "bg-ivory/90 text-espresso" : "bg-ivory/80 text-espresso",
              )}
            >
              {p.isNew ? "New" : "Bestseller"}
            </span>
          )}
        </div>
      </Link>

      <WishlistButton
        slug={p.slug}
        name={p.name}
        tone={p.images[0].type === "render" && p.images[0].ground === "slate" ? "light" : "dark"}
        className="absolute right-1 top-1 sm:right-2 sm:top-2"
      />

      {/* Quick add: revealed on hover/focus on desktop, always available on touch */}
      <button
        type="button"
        onClick={quickAdd}
        aria-label={`Add ${p.name} to bag`}
        className={cn(
          "absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center bg-ivory/90 text-espresso transition-all duration-300 ease-[var(--ease-swrn)] hover:bg-slate hover:text-ivory",
          "lg:bottom-3 lg:left-3 lg:right-3 lg:h-11 lg:w-auto lg:translate-y-3 lg:gap-2 lg:opacity-0 lg:group-focus-within/card:translate-y-0 lg:group-focus-within/card:opacity-100 lg:group-hover/card:translate-y-0 lg:group-hover/card:opacity-100",
        )}
      >
        {added ? <Check size={16} strokeWidth={1.5} /> : <Plus size={16} strokeWidth={1.25} />}
        <span className="label hidden text-[0.625rem] lg:inline">{added ? "Added to bag" : "Quick add"}</span>
      </button>
      </div>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="display text-[1.0625rem] leading-snug sm:text-lg">
            <Link href={`/products/${p.slug}`} className="link-underline">
              {p.name}
            </Link>
          </h3>
          <p className="mt-1 text-[0.75rem] text-muted">{finishLabel[p.finish]}</p>
        </div>
        <p className="shrink-0 pt-0.5 text-small font-medium tabular-nums">{formatPrice(p.price)}</p>
      </div>
    </article>
  );
}
