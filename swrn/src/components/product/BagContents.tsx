"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Gift } from "lucide-react";
import { getProduct } from "@/data/products";
import { finishLabel } from "@/data/catalog";
import { useBag, bagTotals } from "@/store/bag";
import { formatPrice, cn } from "@/lib/format";
import { ease } from "@/lib/motion";
import { ProductMedia } from "./ProductMedia";
import { QtyStepper } from "./QtyStepper";

export function BagLines({ onNavigate, compact }: { onNavigate?: () => void; compact?: boolean }) {
  const lines = useBag((s) => s.lines);
  const setQty = useBag((s) => s.setQty);
  const remove = useBag((s) => s.remove);
  const setGift = useBag((s) => s.setGift);

  return (
    <ul className="divide-y divide-line-soft">
      <AnimatePresence initial={false}>
        {lines.map((line) => {
          const p = getProduct(line.slug);
          if (!p) return null;
          return (
            <motion.li
              key={line.slug}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0, transition: { duration: 0.35, ease } }}
              transition={{ duration: 0.45, ease }}
              className="overflow-hidden"
            >
              <div className={cn("flex gap-4 py-5", !compact && "sm:gap-6 sm:py-7")}>
                <Link
                  href={`/products/${p.slug}`}
                  onClick={onNavigate}
                  className={cn("relative block shrink-0 overflow-hidden", compact ? "h-[7.5rem] w-24" : "h-[7.5rem] w-24 sm:h-40 sm:w-32")}
                  tabIndex={-1}
                  aria-hidden
                >
                  <ProductMedia product={p} image={p.images[0]} sizes="128px" decorative />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link href={`/products/${p.slug}`} onClick={onNavigate} className="display link-underline text-lg leading-snug">
                        {p.name}
                      </Link>
                      <p className="mt-0.5 text-[0.8125rem] text-muted">{finishLabel[p.finish]}</p>
                    </div>
                    <p className="text-small font-medium tabular-nums">{formatPrice(p.price * line.qty)}</p>
                  </div>
                  <label className="mt-3 inline-flex w-fit cursor-pointer items-center gap-2 text-[0.8125rem] text-muted">
                    <input
                      type="checkbox"
                      checked={line.giftWrap}
                      onChange={(e) => setGift(p.slug, e.target.checked, line.giftNote)}
                      className="h-3.5 w-3.5 accent-slate"
                    />
                    <Gift size={14} strokeWidth={1.5} aria-hidden /> Gift packaging and note
                  </label>
                  {line.giftWrap && (
                    <label className="mt-2 block">
                      <span className="sr-only">Gift note for {p.name}</span>
                      <input
                        type="text"
                        maxLength={120}
                        value={line.giftNote ?? ""}
                        onChange={(e) => setGift(p.slug, true, e.target.value)}
                        placeholder="A little something to keep."
                        className="w-full border-b border-line-soft bg-transparent py-1.5 text-[0.8125rem] italic outline-none focus:border-espresso"
                      />
                    </label>
                  )}
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <QtyStepper size="sm" value={line.qty} onChange={(n) => setQty(p.slug, n)} label={`Quantity of ${p.name}`} />
                    <button type="button" onClick={() => remove(p.slug)} className="label link-underline text-muted">
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}

export function BagSummary({ onCheckout }: { onCheckout?: () => void }) {
  const lines = useBag((s) => s.lines);
  const { subtotal, count } = bagTotals(lines);
  const gifts = lines.filter((l) => l.giftWrap).length;
  return (
    <div>
      <dl className="space-y-2 text-small">
        <div className="flex justify-between">
          <dt>
            Subtotal <span className="text-muted">({count} {count === 1 ? "piece" : "pieces"})</span>
          </dt>
          <dd className="font-medium tabular-nums">{formatPrice(subtotal)}</dd>
        </div>
        {gifts > 0 && (
          <div className="flex justify-between text-muted">
            <dt>Gift packaging and note</dt>
            <dd>Included</dd>
          </div>
        )}
        <div className="flex justify-between text-muted">
          <dt>Delivery</dt>
          <dd>Calculated at checkout</dd>
        </div>
      </dl>
      <p className="mt-3 text-[0.8125rem] leading-relaxed text-muted">
        We deliver across India. Check your PIN code on any product page for an estimated window.
      </p>
      <Link
        href="/checkout"
        onClick={onCheckout}
        className="group/btn mt-5 flex min-h-13 w-full items-center justify-center gap-3 bg-slate py-4 text-[0.75rem] uppercase tracking-[0.16em] text-ivory transition-colors duration-200 hover:bg-espresso active:scale-[0.99]"
      >
        Checkout <span aria-hidden className="transition-transform duration-300 group-hover/btn:translate-x-1">→</span>
      </Link>
    </div>
  );
}
