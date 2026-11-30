"use client";

import { Heart } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { ButtonLink } from "@/components/ui/Button";
import { getProduct } from "@/data/products";
import type { Product } from "@/data/types";
import { useWishlist } from "@/store/wishlist";
import { useRecent } from "@/store/recent";
import { useHydrated } from "@/lib/useHydrated";

/** Accounts are not connected yet; wishlist and recently viewed live in this browser. */
export function AccountPage() {
  const hydrated = useHydrated();
  const wish = useWishlist((s) => s.slugs)
    .map(getProduct)
    .filter((p): p is Product => Boolean(p));
  const recent = useRecent((s) => s.slugs)
    .map(getProduct)
    .filter((p): p is Product => Boolean(p))
    .slice(0, 4);

  return (
    <div className="site-container pb-24 pt-10 lg:pb-32 lg:pt-14">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-gutter">
        <div className="lg:col-span-6">
          <p className="label text-champagne-ink">Your account</p>
          <h1 className="display mt-4 text-title">
            Welcome <em>back.</em>
          </h1>
        </div>
        <div className="border-l border-champagne pl-6 lg:col-span-5 lg:col-start-8 lg:self-end">
          <p className="text-body">Sign-in opens with our launch.</p>
          <p className="mt-2 text-small text-muted">
            Until then, your wishlist and recently viewed pieces are kept in this browser, so they are here when you return.
          </p>
        </div>
      </div>

      <section id="wishlist" className="mt-16 scroll-mt-28 border-t border-line-soft pt-12" aria-labelledby="wish-title">
        <h2 id="wish-title" className="display text-subhead">
          Your <em>wishlist</em> {hydrated && wish.length > 0 && <span className="align-top text-small not-italic text-muted">({wish.length})</span>}
        </h2>
        {!hydrated ? (
          <div className="mt-8 h-40 animate-pulse bg-ivory-light" aria-hidden />
        ) : wish.length === 0 ? (
          <div className="mt-8 flex flex-col items-start gap-4">
            <p className="flex items-center gap-2 text-muted">
              <Heart size={16} strokeWidth={1.25} /> Tap the heart on any piece to save it here.
            </p>
            <ButtonLink href="/shop" variant="outline" arrow>
              Browse jewellery
            </ButtonLink>
          </div>
        ) : (
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-gutter">
            {wish.map((p) => (
              <li key={p.slug}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {hydrated && recent.length > 0 && (
        <section className="mt-20 border-t border-line-soft pt-12" aria-labelledby="recent-title">
          <h2 id="recent-title" className="display text-subhead">
            Recently <em>viewed</em>
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-gutter">
            {recent.map((p) => (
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
