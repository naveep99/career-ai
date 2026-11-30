"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { motion } from "motion/react";
import { useDeferredValue, useMemo, useState } from "react";
import { Drawer } from "@/components/ui/Drawer";
import { ProductMedia } from "@/components/product/ProductMedia";
import { searchProducts } from "@/lib/search";
import { formatPrice } from "@/lib/format";
import { ease } from "@/lib/motion";
import { useUI } from "@/store/ui";
import { categories } from "@/data/catalog";

const suggestions = [
  { label: "Bloom", q: "bloom" },
  { label: "Hoops", q: "hoop" },
  { label: "White gold-tone", q: "white gold-tone" },
  { label: "Evening", q: "evening" },
  { label: "Gift sets", q: "set" },
];

export function SearchPanel() {
  const open = useUI((s) => s.panel === "search");
  const setPanel = useUI((s) => s.setPanel);
  const close = () => setPanel(null);
  return (
    <Drawer open={open} onClose={close} side="top" label="Search">
      <SearchBody onClose={close} />
    </Drawer>
  );
}

function SearchBody({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const deferred = useDeferredValue(q);
  const results = useMemo(() => searchProducts(deferred).slice(0, 6), [deferred]);
  const trimmed = deferred.trim();

  const submit = (value: string) => {
    const v = value.trim();
    if (!v) return;
    onClose();
    router.push(`/shop?q=${encodeURIComponent(v)}`);
  };

  return (
    <div className="site-container overflow-y-auto pb-10 pt-5 lg:pb-14 lg:pt-8">
      <div className="flex items-center justify-between">
        <p className="label text-muted">Search SWRN</p>
        <button type="button" onClick={onClose} className="-mr-2 p-2" aria-label="Close search">
          <X size={22} strokeWidth={1.25} />
        </button>
      </div>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          submit(q);
        }}
        className="mt-4 flex items-center gap-4 border-b border-espresso/40 pb-3 focus-within:border-espresso"
      >
        <Search size={22} strokeWidth={1.25} className="shrink-0 text-muted" aria-hidden />
        <label htmlFor="site-search" className="sr-only">
          Search jewellery
        </label>
        <input
          id="site-search"
          data-autofocus
          type="search"
          autoComplete="off"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Earrings, bloom, a gift for her…"
          className="display w-full bg-transparent text-[1.75rem] leading-tight outline-none sm:text-[2.5rem]"
        />
      </form>

      {!trimmed ? (
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <div>
            <p className="label mb-4 text-muted">Often searched</p>
            <ul className="flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <li key={s.q}>
                  <button
                    type="button"
                    onClick={() => setQ(s.q)}
                    className="border border-line-soft px-4 py-2 text-small transition-colors hover:border-espresso"
                  >
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="label mb-4 text-muted">Browse</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/shop/${c.slug}`} onClick={onClose} className="display link-underline text-xl">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div className="mt-8" aria-live="polite">
          <p className="label mb-5 text-muted">
            {results.length ? `Pieces matching “${trimmed}”` : `Nothing matches “${trimmed}” yet`}
          </p>
          {results.length > 0 ? (
            <>
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {results.map((p, i) => (
                  <motion.li
                    key={p.slug}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease, delay: i * 0.04 }}
                  >
                    <Link href={`/products/${p.slug}`} onClick={onClose} className="group block">
                      <div className="relative aspect-[4/5] overflow-hidden">
                        <ProductMedia product={p} image={p.images[0]} sizes="(min-width: 1024px) 15vw, 45vw" decorative />
                      </div>
                      <p className="mt-2 text-small">{p.name}</p>
                      <p className="text-small text-muted">{formatPrice(p.price)}</p>
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <button type="button" onClick={() => submit(q)} className="label link-underline mt-8">
                See all results
              </button>
            </>
          ) : (
            <p className="max-w-md text-body text-muted">
              Try a piece — “studs”, “necklace” — or a finish such as “yellow gold-tone”.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
