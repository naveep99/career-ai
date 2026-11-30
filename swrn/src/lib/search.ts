import { products } from "@/data/products";
import { categories, collections, finishLabel } from "@/data/catalog";

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "");

export function searchProducts(query: string) {
  const terms = norm(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return products
    .map((p) => {
      const hay = norm(
        [
          p.name,
          p.tagline,
          p.description,
          categories.find((c) => c.slug === p.category)?.name,
          collections.find((c) => c.slug === p.collection)?.name,
          finishLabel[p.finish],
          p.stone ?? "",
        ].join(" "),
      );
      const name = norm(p.name);
      let score = 0;
      for (const t of terms) {
        const stem = t.replace(/s$/, "");
        if (!hay.includes(stem)) return { p, score: -1 };
        score += name.includes(stem) ? 3 : 1;
      }
      return { p, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.p);
}
