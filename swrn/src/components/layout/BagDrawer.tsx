"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { BagLines, BagSummary } from "@/components/product/BagContents";
import { ButtonLink } from "@/components/ui/Button";
import { Sparkle } from "@/components/ui/Motifs";
import { useBag, bagTotals } from "@/store/bag";

export function BagDrawer() {
  const isOpen = useBag((s) => s.isOpen);
  const close = useBag((s) => s.close);
  const lines = useBag((s) => s.lines);
  const { count } = bagTotals(lines);

  return (
    <Drawer open={isOpen} onClose={close} side="right" label="Shopping bag">
      <div className="flex h-[var(--header-h)] shrink-0 items-center justify-between border-b border-line-soft px-5 sm:px-7">
        <p className="display text-2xl">
          Your bag <span className="align-top text-small text-muted">({count})</span>
        </p>
        <button type="button" onClick={close} className="-mr-2 p-2" aria-label="Close bag" data-autofocus>
          <X size={22} strokeWidth={1.25} />
        </button>
      </div>

      {lines.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <Sparkle className="h-4 w-4 text-champagne" />
          <p className="display mt-5 text-3xl">Your bag is waiting.</p>
          <p className="mt-3 max-w-xs text-small text-muted">Something for a working Tuesday, or for an evening out. Choose a piece to begin.</p>
          <div className="mt-8 flex flex-col gap-3">
            <ButtonLink href="/shop" onClick={close} arrow>
              Shop jewellery
            </ButtonLink>
            <Link href="/gift-edit" onClick={close} className="label link-underline mx-auto py-2">
              Explore the gift edit
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto px-5 sm:px-7">
            <BagLines onNavigate={close} compact />
          </div>
          <div className="shrink-0 border-t border-line-soft bg-ivory-light px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 sm:px-7">
            <BagSummary onCheckout={close} />
            <Link href="/bag" onClick={close} className="label link-underline mx-auto mt-4 block w-fit py-1 text-muted">
              View full bag
            </Link>
          </div>
        </>
      )}
    </Drawer>
  );
}
