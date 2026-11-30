import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { categories, collections } from "@/data/catalog";
import { products } from "@/data/products";
import { helpPages } from "@/content/help";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/shop",
    "/new-arrivals",
    "/collections",
    "/gift-edit",
    "/our-story",
    ...categories.map((c) => `/shop/${c.slug}`),
    ...collections.map((c) => `/collections/${c.slug}`),
    ...products.map((p) => `/products/${p.slug}`),
    ...helpPages.map((h) => `/help/${h.slug}`),
  ];
  return paths.map((p) => ({ url: `${site.url}${p}`, changeFrequency: "weekly", priority: p === "/" ? 1 : 0.7 }));
}
