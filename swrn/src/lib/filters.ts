import type { CategorySlug, CollectionSlug, Finish, GiftOccasion, Product } from "@/data/types";
import { priceBounds } from "@/data/products";
import { searchProducts } from "./search";

export type SortKey = "featured" | "newest" | "price-asc" | "price-desc" | "bestsellers";

export const sortOptions: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "bestsellers", label: "Bestsellers" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
];

export type Filters = {
  q: string;
  category: CategorySlug[];
  collection: CollectionSlug[];
  finish: Finish[];
  stone: ("stone" | "plain")[];
  occasion: GiftOccasion[];
  min: number;
  max: number;
  sort: SortKey;
};

const list = <T extends string>(v: string | null) => (v ? (v.split(",").filter(Boolean) as T[]) : []);

export function parseFilters(sp: URLSearchParams): Filters {
  const min = Number(sp.get("min"));
  const max = Number(sp.get("max"));
  const sort = sp.get("sort") as SortKey | null;
  return {
    q: sp.get("q") ?? "",
    category: list(sp.get("category")),
    collection: list(sp.get("collection")),
    finish: list(sp.get("finish")),
    stone: list(sp.get("stone")),
    occasion: list(sp.get("occasion")),
    min: Number.isFinite(min) && min > 0 ? min : priceBounds.min,
    max: Number.isFinite(max) && max > 0 ? max : priceBounds.max,
    sort: sort && sortOptions.some((o) => o.value === sort) ? sort : "featured",
  };
}

export function filtersToParams(f: Filters) {
  const sp = new URLSearchParams();
  if (f.q) sp.set("q", f.q);
  if (f.category.length) sp.set("category", f.category.join(","));
  if (f.collection.length) sp.set("collection", f.collection.join(","));
  if (f.finish.length) sp.set("finish", f.finish.join(","));
  if (f.stone.length) sp.set("stone", f.stone.join(","));
  if (f.occasion.length) sp.set("occasion", f.occasion.join(","));
  if (f.min > priceBounds.min) sp.set("min", String(f.min));
  if (f.max < priceBounds.max) sp.set("max", String(f.max));
  if (f.sort !== "featured") sp.set("sort", f.sort);
  return sp;
}

/** Number of user-facing filters applied (search and sort excluded). */
export function activeCount(f: Filters) {
  return (
    f.category.length +
    f.collection.length +
    f.finish.length +
    f.stone.length +
    f.occasion.length +
    (f.min > priceBounds.min || f.max < priceBounds.max ? 1 : 0)
  );
}

export function applyFilters(source: Product[], f: Filters) {
  // Compare by slug: products passed from a server page arrive as serialised copies, not the same objects.
  let out = source;
  if (f.q) {
    const ranked = searchProducts(f.q).map((p) => p.slug);
    out = ranked.map((slug) => source.find((p) => p.slug === slug)).filter((p): p is Product => Boolean(p));
  } else out = [...source];
  if (f.category.length) out = out.filter((p) => f.category.includes(p.category));
  if (f.collection.length) out = out.filter((p) => f.collection.includes(p.collection));
  if (f.finish.length) out = out.filter((p) => f.finish.includes(p.finish));
  if (f.stone.length) out = out.filter((p) => f.stone.includes(p.stone ? "stone" : "plain"));
  if (f.occasion.length) out = out.filter((p) => p.giftOccasions.some((o) => f.occasion.includes(o)));
  out = out.filter((p) => p.price >= f.min && p.price <= f.max);

  const featured = (p: Product) => (p.isBestseller ? 0 : 1) * 100 + (p.isNew ? 0 : 50) + p.launchOrder;
  const sorters: Record<SortKey, (a: Product, b: Product) => number> = {
    featured: (a, b) => (f.q ? 0 : featured(a) - featured(b)),
    newest: (a, b) => a.launchOrder - b.launchOrder,
    bestsellers: (a, b) => Number(b.isBestseller) - Number(a.isBestseller) || a.launchOrder - b.launchOrder,
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
  };
  return out.sort(sorters[f.sort]);
}
