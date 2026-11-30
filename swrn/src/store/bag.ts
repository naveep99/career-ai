"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { getProduct } from "@/data/products";

export type BagLine = { slug: string; qty: number; giftWrap: boolean; giftNote?: string };

type BagState = {
  lines: BagLine[];
  isOpen: boolean;
  /** Bumped on every add so the header can animate the count. */
  pulse: number;
  lastAdded?: string;
  add: (slug: string, qty?: number, opts?: { giftWrap?: boolean; giftNote?: string; open?: boolean }) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  setGift: (slug: string, giftWrap: boolean, giftNote?: string) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
};

export const MAX_QTY = 10;

export const useBag = create<BagState>()(
  persist(
    (set) => ({
      lines: [],
      isOpen: false,
      pulse: 0,
      add: (slug, qty = 1, opts) =>
        set((s) => {
          const existing = s.lines.find((l) => l.slug === slug);
          const lines = existing
            ? s.lines.map((l) =>
                l.slug === slug
                  ? {
                      ...l,
                      qty: Math.min(MAX_QTY, l.qty + qty),
                      giftWrap: opts?.giftWrap ?? l.giftWrap,
                      giftNote: opts?.giftNote ?? l.giftNote,
                    }
                  : l,
              )
            : [...s.lines, { slug, qty: Math.min(MAX_QTY, qty), giftWrap: !!opts?.giftWrap, giftNote: opts?.giftNote }];
          return { lines, pulse: s.pulse + 1, lastAdded: slug, isOpen: opts?.open ?? true };
        }),
      setQty: (slug, qty) =>
        set((s) => ({
          lines:
            qty <= 0
              ? s.lines.filter((l) => l.slug !== slug)
              : s.lines.map((l) => (l.slug === slug ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)),
        })),
      remove: (slug) => set((s) => ({ lines: s.lines.filter((l) => l.slug !== slug) })),
      setGift: (slug, giftWrap, giftNote) =>
        set((s) => ({ lines: s.lines.map((l) => (l.slug === slug ? { ...l, giftWrap, giftNote } : l)) })),
      clear: () => set({ lines: [] }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
    }),
    {
      name: "swrn-bag",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({ lines: s.lines }),
      // Drop lines whose product no longer exists in the catalogue.
      merge: (persisted, current) => {
        const p = persisted as Partial<BagState> | undefined;
        return { ...current, lines: (p?.lines ?? []).filter((l) => getProduct(l.slug)) };
      },
    },
  ),
);

export function bagTotals(lines: BagLine[]) {
  let count = 0;
  let subtotal = 0;
  for (const l of lines) {
    const p = getProduct(l.slug);
    if (!p) continue;
    count += l.qty;
    subtotal += p.price * l.qty;
  }
  return { count, subtotal };
}
