"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import type { CategorySlug, CollectionSlug, Product } from "@/data/types";
import { categories, collections, finishLabel, giftOccasions } from "@/data/catalog";
import { priceBounds } from "@/data/products";
import { photo } from "@/data/images";
import { activeCount, applyFilters, filtersToParams, parseFilters, sortOptions, type Filters, type SortKey } from "@/lib/filters";
import { cn, formatPrice } from "@/lib/format";
import { ease } from "@/lib/motion";
import { ProductCard } from "@/components/product/ProductCard";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { PriceRange } from "./PriceRange";

type Props = {
  products: Product[];
  /** Locks the category facet (category pages). */
  lockCategory?: CategorySlug;
  lockCollection?: CollectionSlug;
  /** Show the category chips rail. */
  categoryNav?: boolean;
  /** Insert an editorial tile into the grid. */
  editorial?: boolean;
};

export function ShopView({ products, lockCategory, lockCollection, categoryNav = true, editorial = true }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const filters = useMemo(() => parseFilters(new URLSearchParams(sp.toString())), [sp]);
  const results = useMemo(() => applyFilters(products, filters), [products, filters]);
  const [open, setOpen] = useState(false);
  const [, startTransition] = useTransition();
  const count = activeCount(filters);

  const commit = (next: Filters) => {
    const qs = filtersToParams(next).toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };
  const clearAll = () => commit({ ...parseFilters(new URLSearchParams()), q: filters.q, sort: filters.sort });

  const pills = buildPills(filters, commit);
  const showEditorial = editorial && count === 0 && !filters.q && results.length > 6;

  return (
    <div>
      {/* Toolbar */}
      <div className="sticky top-[var(--header-h)] z-30 border-y border-line-soft bg-ivory/95 backdrop-blur-[2px]">
        <div className="site-container flex h-14 items-center gap-6">
          {categoryNav && (
            <nav aria-label="Categories" className="no-scrollbar -ml-1 hidden flex-1 gap-6 overflow-x-auto md:flex">
              <CategoryChip href="/shop" active={pathname === "/shop"} label="All" />
              {categories.map((c) => (
                <CategoryChip key={c.slug} href={`/shop/${c.slug}`} active={pathname === `/shop/${c.slug}`} label={c.name} />
              ))}
            </nav>
          )}
          <p className={cn("text-[0.8125rem] text-muted", categoryNav ? "md:hidden" : "")} aria-live="polite">
            {results.length} {results.length === 1 ? "piece" : "pieces"}
          </p>
          <div className="ml-auto flex items-center gap-2 sm:gap-5">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="label flex items-center gap-2 py-2"
              aria-haspopup="dialog"
            >
              <SlidersHorizontal size={15} strokeWidth={1.25} />
              Filter
              {count > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-slate px-1 text-[0.5625rem] tracking-normal text-ivory">
                  {count}
                </span>
              )}
            </button>
            <span className="h-4 w-px bg-line-soft" aria-hidden />
            <label className="relative flex items-center">
              <span className="sr-only">Sort by</span>
              <select
                value={filters.sort}
                onChange={(e) => commit({ ...filters, sort: e.target.value as SortKey })}
                className="label cursor-pointer appearance-none bg-transparent py-2 pr-5 text-right outline-none"
              >
                {sortOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={13} strokeWidth={1.25} className="pointer-events-none absolute right-0" />
            </label>
          </div>
        </div>
      </div>

      <div className="site-container pb-24 pt-8 lg:pb-32">
        {/* Active filters */}
        <div className="flex min-h-8 flex-wrap items-center gap-2">
          {filters.q && (
            <Pill
              label={`“${filters.q}”`}
              onRemove={() => commit({ ...filters, q: "" })}
              prefix="Search"
            />
          )}
          {pills.map((p) => (
            <Pill key={p.key} label={p.label} onRemove={p.remove} />
          ))}
          {(count > 0 || filters.q) && (
            <button type="button" onClick={() => commit({ ...parseFilters(new URLSearchParams()), sort: filters.sort })} className="label link-underline ml-2 text-muted">
              Clear all
            </button>
          )}
          <p className={cn("ml-auto hidden text-[0.8125rem] text-muted", categoryNav && "md:block")} aria-live="polite">
            {results.length} {results.length === 1 ? "piece" : "pieces"}
          </p>
        </div>

        {results.length === 0 ? (
          <div className="py-24 text-center">
            <p className="display text-3xl">Nothing matches these filters yet.</p>
            <p className="mt-3 text-muted">Try fewer filters, or browse everything.</p>
            <div className="mt-8 flex justify-center gap-4">
              <Button variant="outline" onClick={() => commit({ ...parseFilters(new URLSearchParams()) })}>
                Clear filters
              </Button>
            </div>
          </div>
        ) : (
          <LayoutGroup>
            <motion.ul layout className="mt-6 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-gutter lg:gap-y-16">
              <AnimatePresence mode="popLayout" initial={false}>
                {results.map((p, i) => (
                  <ResultItem key={p.slug} index={i}>
                    <ProductCard product={p} preload={i < 4} />
                  </ResultItem>
                ))}
                {showEditorial && (
                  <motion.li
                    key="editorial"
                    layout
                    className="col-span-2 row-span-1 md:col-span-1 md:row-span-2 lg:col-span-2"
                    style={{ order: 4 }}
                  >
                    <Link href="/collections/after-hours" className="group relative block h-full min-h-[24rem] overflow-hidden bg-slate text-ivory">
                      <Image
                        src={photo.midnightPortrait.src}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 50vw, 100vw"
                        className="object-cover object-[60%_30%] opacity-90 transition-transform duration-[1600ms] ease-[var(--ease-swrn)] group-hover:scale-[1.04]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-deep/85 via-slate-deep/10 to-transparent" />
                      <div className="absolute inset-x-6 bottom-6 sm:inset-x-8 sm:bottom-8">
                        <p className="label text-champagne">Chapter II</p>
                        <p className="display mt-3 text-[2.25rem] italic leading-none sm:text-[2.75rem]">After Hours</p>
                        <p className="mt-3 max-w-xs text-small text-ivory/80">When the light goes indigo, the blooms come forward.</p>
                        <span className="label link-underline mt-5 inline-block">Shop the evening edit</span>
                      </div>
                    </Link>
                  </motion.li>
                )}
              </AnimatePresence>
            </motion.ul>
          </LayoutGroup>
        )}
      </div>

      <FilterDrawer
        open={open}
        onClose={() => setOpen(false)}
        filters={filters}
        products={products}
        lockCategory={lockCategory}
        lockCollection={lockCollection}
        onApply={(f) => {
          commit(f);
          setOpen(false);
        }}
        onClear={clearAll}
      />
    </div>
  );
}

function ResultItem({ children, index }: { children: React.ReactNode; index: number }) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.2 } }}
      transition={{ duration: 0.6, ease, delay: Math.min(index, 8) * 0.04 }}
      style={{ order: index < 4 ? index : index + 1 }}
    >
      {children}
    </motion.li>
  );
}

function CategoryChip({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link href={href} className={cn("label link-underline shrink-0 py-2", active ? "text-espresso" : "text-muted hover:text-espresso")} aria-current={active ? "page" : undefined}>
      {label}
    </Link>
  );
}

function Pill({ label, onRemove, prefix }: { label: string; onRemove: () => void; prefix?: string }) {
  return (
    <motion.button
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      type="button"
      onClick={onRemove}
      className="flex items-center gap-2 border border-line-soft bg-ivory-light px-3 py-1.5 text-[0.8125rem] transition-colors hover:border-espresso"
      aria-label={`Remove filter ${prefix ? prefix + " " : ""}${label}`}
    >
      {prefix && <span className="text-muted">{prefix}</span>}
      {label}
      <X size={12} strokeWidth={1.5} />
    </motion.button>
  );
}

function buildPills(f: Filters, commit: (f: Filters) => void) {
  const pills: { key: string; label: string; remove: () => void }[] = [];
  const without = <K extends keyof Filters>(k: K, v: string) => () =>
    commit({ ...f, [k]: (f[k] as string[]).filter((x) => x !== v) } as Filters);
  f.category.forEach((c) => pills.push({ key: `c-${c}`, label: categories.find((x) => x.slug === c)?.name ?? c, remove: without("category", c) }));
  f.collection.forEach((c) => pills.push({ key: `col-${c}`, label: collections.find((x) => x.slug === c)?.name ?? c, remove: without("collection", c) }));
  f.finish.forEach((c) => pills.push({ key: `f-${c}`, label: finishLabel[c], remove: without("finish", c) }));
  f.stone.forEach((c) => pills.push({ key: `s-${c}`, label: c === "stone" ? "With stones" : "Polished metal", remove: without("stone", c) }));
  f.occasion.forEach((c) => pills.push({ key: `o-${c}`, label: giftOccasions.find((x) => x.slug === c)?.name ?? c, remove: without("occasion", c) }));
  if (f.min > priceBounds.min || f.max < priceBounds.max)
    pills.push({
      key: "price",
      label: `${formatPrice(f.min)} – ${formatPrice(f.max)}`,
      remove: () => commit({ ...f, min: priceBounds.min, max: priceBounds.max }),
    });
  return pills;
}

function FilterDrawer({
  open,
  onClose,
  filters,
  products,
  lockCategory,
  lockCollection,
  onApply,
  onClear,
}: {
  open: boolean;
  onClose: () => void;
  filters: Filters;
  products: Product[];
  lockCategory?: CategorySlug;
  lockCollection?: CollectionSlug;
  onApply: (f: Filters) => void;
  onClear: () => void;
}) {
  return (
    <Drawer open={open} onClose={onClose} label="Filter jewellery">
      <FilterForm
        initial={filters}
        products={products}
        lockCategory={lockCategory}
        lockCollection={lockCollection}
        onApply={onApply}
        onClose={onClose}
        onClear={onClear}
      />
    </Drawer>
  );
}

function FilterForm({
  initial,
  products,
  lockCategory,
  lockCollection,
  onApply,
  onClose,
  onClear,
}: {
  initial: Filters;
  products: Product[];
  lockCategory?: CategorySlug;
  lockCollection?: CollectionSlug;
  onApply: (f: Filters) => void;
  onClose: () => void;
  onClear: () => void;
}) {
  const [draft, setDraft] = useState<Filters>(initial);
  const preview = applyFilters(products, draft).length;

  const toggle = <K extends "category" | "collection" | "finish" | "stone" | "occasion">(k: K, v: Filters[K][number]) =>
    setDraft((d) => {
      const arr = d[k] as string[];
      return { ...d, [k]: arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v] };
    });

  const countFor = (patch: Partial<Filters>) => applyFilters(products, { ...draft, ...patch }).length;

  return (
    <>
      <div className="flex h-[var(--header-h)] shrink-0 items-center justify-between border-b border-line-soft px-6">
        <p className="display text-2xl">Filter</p>
        <button type="button" onClick={onClose} className="-mr-2 p-2" aria-label="Close filters" data-autofocus>
          <X size={22} strokeWidth={1.25} />
        </button>
      </div>
      <div className="flex-1 space-y-9 overflow-y-auto px-6 py-8">
        {!lockCategory && (
          <Group title="Category">
            {categories.map((c) => (
              <Check
                key={c.slug}
                label={c.name}
                checked={draft.category.includes(c.slug)}
                onChange={() => toggle("category", c.slug)}
                count={countFor({ category: [c.slug] })}
              />
            ))}
          </Group>
        )}
        {!lockCollection && (
          <Group title="Collection">
            {collections.map((c) => (
              <Check
                key={c.slug}
                label={c.name}
                checked={draft.collection.includes(c.slug)}
                onChange={() => toggle("collection", c.slug)}
                count={countFor({ collection: [c.slug] })}
              />
            ))}
          </Group>
        )}
        <Group title="Finish">
          {(Object.keys(finishLabel) as (keyof typeof finishLabel)[]).map((f) => (
            <Check key={f} label={finishLabel[f]} checked={draft.finish.includes(f)} onChange={() => toggle("finish", f)} count={countFor({ finish: [f] })} swatch={f} />
          ))}
        </Group>
        <Group title="Price">
          <PriceRange
            min={priceBounds.min}
            max={priceBounds.max}
            value={[draft.min, draft.max]}
            onChange={([min, max]) => setDraft((d) => ({ ...d, min, max }))}
          />
        </Group>
        <Group title="Detail">
          <Check label="With cubic zirconia" checked={draft.stone.includes("stone")} onChange={() => toggle("stone", "stone")} count={countFor({ stone: ["stone"] })} />
          <Check label="Polished metal only" checked={draft.stone.includes("plain")} onChange={() => toggle("stone", "plain")} count={countFor({ stone: ["plain"] })} />
        </Group>
        <Group title="Gifting">
          {giftOccasions.map((o) => (
            <Check key={o.slug} label={o.name} checked={draft.occasion.includes(o.slug)} onChange={() => toggle("occasion", o.slug)} count={countFor({ occasion: [o.slug] })} />
          ))}
        </Group>
      </div>
      <div className="grid shrink-0 grid-cols-[auto_1fr] items-center gap-4 border-t border-line-soft bg-ivory-light px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
        <button
          type="button"
          className="label link-underline px-2 text-muted"
          onClick={() => {
            setDraft((d) => ({ ...parseFilters(new URLSearchParams()), q: d.q, sort: d.sort }));
            onClear();
          }}
        >
          Clear all
        </button>
        <Button onClick={() => onApply(draft)} disabled={preview === 0}>
          {preview === 0 ? "No pieces match" : `Show ${preview} ${preview === 1 ? "piece" : "pieces"}`}
        </Button>
      </div>
    </>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="label mb-4 text-muted">{title}</legend>
      <div className="space-y-1">{children}</div>
    </fieldset>
  );
}

const swatches: Record<string, string> = {
  "yellow-gold-tone": "linear-gradient(135deg,#B8894B,#F3DDAE,#C9A066)",
  "white-gold-tone": "linear-gradient(135deg,#A5ADB6,#F7F9FB,#C3C9D0)",
  "silver-tone": "linear-gradient(135deg,#9FA6AE,#FBFCFD,#BEC4CB)",
};

function Check({ label, checked, onChange, count, swatch }: { label: string; checked: boolean; onChange: () => void; count: number; swatch?: string }) {
  return (
    <label className={cn("flex cursor-pointer items-center gap-3 py-1.5 text-small", count === 0 && !checked && "opacity-45")}>
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span className="flex h-4 w-4 shrink-0 items-center justify-center border border-espresso/50 transition-colors peer-checked:border-slate peer-checked:bg-slate peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2">
        <svg viewBox="0 0 12 12" className={cn("h-2.5 w-2.5 text-ivory transition-opacity", checked ? "opacity-100" : "opacity-0")} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="M2 6.5 5 9l5-6" />
        </svg>
      </span>
      {swatch && <span className="h-3.5 w-3.5 rounded-full border border-espresso/15" style={{ background: swatches[swatch] }} aria-hidden />}
      <span className="flex-1">{label}</span>
      <span className="text-[0.75rem] tabular-nums text-muted">{count}</span>
    </label>
  );
}
