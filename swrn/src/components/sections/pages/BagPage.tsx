"use client";

import { BagLines, BagSummary } from "@/components/product/BagContents";
import { ProductCard } from "@/components/product/ProductCard";
import { ButtonLink } from "@/components/ui/Button";
import { Sparkle } from "@/components/ui/Motifs";
import { bestsellers } from "@/data/products";
import { useBag, bagTotals } from "@/store/bag";
import { useHydrated } from "@/lib/useHydrated";

export function BagPage() {
  const lines = useBag((s) => s.lines);
  const hydrated = useHydrated();
  const { count } = bagTotals(lines);
  const suggestions = bestsellers()
    .filter((p) => !lines.some((l) => l.slug === p.slug))
    .slice(0, 4);

  return (
    <div className="site-container pb-24 pt-10 lg:pb-32 lg:pt-14">
      <h1 className="display text-title">
        Your <em>bag</em> {hydrated && count > 0 && <span className="align-top text-small not-italic text-muted">({count})</span>}
      </h1>
      {!hydrated ? (
        <div className="mt-10 h-40 animate-pulse bg-ivory-light" aria-hidden />
      ) : lines.length === 0 ? (
        <div className="mt-10 flex flex-col items-start gap-5 border-t border-line-soft pt-10">
          <Sparkle className="h-4 w-4 text-champagne" />
          <p className="display text-3xl">Your bag is waiting.</p>
          <p className="max-w-sm text-muted">Something for a working Tuesday, or for an evening out. Choose a piece to begin.</p>
          <ButtonLink href="/shop" arrow>
            Shop jewellery
          </ButtonLink>
        </div>
      ) : (
        <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-gutter">
          <div className="border-t border-line-soft lg:col-span-7">
            <BagLines />
          </div>
          <aside className="lg:col-span-4 lg:col-start-9" aria-label="Order summary">
            <div className="bg-ivory-light p-6 lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:p-8">
              <p className="display mb-6 text-2xl">Summary</p>
              <BagSummary />
            </div>
          </aside>
        </div>
      )}

      {hydrated && suggestions.length > 0 && (
        <section className="mt-24 border-t border-line-soft pt-12" aria-labelledby="also-title">
          <h2 id="also-title" className="display text-subhead">
            You may also <em>reach for</em>
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-gutter">
            {suggestions.map((p) => (
              <li key={p.slug}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
