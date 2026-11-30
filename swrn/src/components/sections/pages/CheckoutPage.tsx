"use client";

import Link from "next/link";
import { getProduct } from "@/data/products";
import { useBag, bagTotals } from "@/store/bag";
import { useHydrated } from "@/lib/useHydrated";
import { formatPrice } from "@/lib/format";
import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { ProductMedia } from "@/components/product/ProductMedia";

/**
 * Checkout placeholder. NO payment gateway, inventory or order system is connected yet.
 * This page summarises the bag honestly and explains that checkout opens at launch.
 * Integrate a payment provider (e.g. Razorpay, Stripe, Cashfree) and an order API here.
 */
export function CheckoutPage() {
  const lines = useBag((s) => s.lines);
  const hydrated = useHydrated();
  const { subtotal, count } = bagTotals(lines);

  return (
    <div className="site-container grid gap-12 pb-24 pt-10 lg:grid-cols-12 lg:gap-gutter lg:pb-32 lg:pt-14">
      <div className="lg:col-span-6">
        <p className="label text-champagne-ink">Checkout</p>
        <h1 className="display mt-4 text-title">
          Almost <em>ready.</em>
        </h1>
        <div className="mt-8 border-l border-champagne pl-6">
          <p className="text-lede">Secure checkout opens with our launch.</p>
          <p className="mt-3 max-w-md text-body text-muted">
            Payments and delivery are not connected on this preview yet, so no order will be placed and nothing will be charged. Your bag is saved
            in this browser — it will be here when checkout opens.
          </p>
        </div>
        <div className="mt-10 flex flex-wrap gap-4">
          <ButtonLink href="/bag" variant="outline">
            Return to bag
          </ButtonLink>
          <ButtonLink href="/shop" arrow>
            Continue shopping
          </ButtonLink>
        </div>
        <p className="mt-8 text-small text-muted">
          Questions about a piece or a gift?{" "}
          <Link href="/help/contact" className="underline underline-offset-2">
            Write to us
          </Link>
          .
        </p>
      </div>

      <aside className="lg:col-span-5 lg:col-start-8" aria-label="Order summary">
        <div className="bg-ivory-light p-6 lg:p-8">
          <div className="flex items-center justify-between">
            <p className="display text-2xl">Your order</p>
            <Logo className="w-[120px] text-slate" />
          </div>
          {!hydrated ? (
            <div className="mt-6 h-32 animate-pulse bg-blush-light/50" aria-hidden />
          ) : lines.length === 0 ? (
            <p className="mt-6 text-muted">Your bag is empty.</p>
          ) : (
            <>
              <ul className="mt-6 divide-y divide-line-soft">
                {lines.map((l) => {
                  const p = getProduct(l.slug);
                  if (!p) return null;
                  return (
                    <li key={l.slug} className="flex items-center gap-4 py-4">
                      <span className="relative block h-20 w-16 shrink-0 overflow-hidden">
                        <ProductMedia product={p} image={p.images[0]} sizes="64px" decorative />
                      </span>
                      <span className="flex-1">
                        <span className="display block text-base">{p.name}</span>
                        <span className="text-[0.8125rem] text-muted">
                          Qty {l.qty}
                          {l.giftWrap ? " · Gift note" : ""}
                        </span>
                      </span>
                      <span className="text-small tabular-nums">{formatPrice(p.price * l.qty)}</span>
                    </li>
                  );
                })}
              </ul>
              <dl className="mt-4 space-y-2 border-t border-line-soft pt-4 text-small">
                <div className="flex justify-between">
                  <dt>Subtotal ({count})</dt>
                  <dd className="font-medium tabular-nums">{formatPrice(subtotal)}</dd>
                </div>
                <div className="flex justify-between text-muted">
                  <dt>Delivery</dt>
                  <dd>Confirmed at checkout</dd>
                </div>
              </dl>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
