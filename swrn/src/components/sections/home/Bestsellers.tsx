"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useState } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { bestsellers } from "@/data/products";
import { categories } from "@/data/catalog";
import { cn } from "@/lib/format";
import { ease } from "@/lib/motion";

const tabs = [{ slug: "all", name: "All" }, ...categories.filter((c) => c.slug !== "sets").map((c) => ({ slug: c.slug, name: c.name }))];

export function Bestsellers() {
  const [tab, setTab] = useState("all");
  const all = bestsellers();
  const shown = (tab === "all" ? all : all.filter((p) => p.category === tab)).slice(0, 4);

  return (
    <section className="bg-ivory-light py-20 lg:py-32" aria-labelledby="bestsellers-title">
      <div className="site-container">
        <SectionHeading id="bestsellers-title" kicker="Bestsellers" title="Most reached" italic="for." />

        <LayoutGroup>
          <div role="tablist" aria-label="Filter bestsellers" className="no-scrollbar -mx-[var(--spacing-margin)] mt-10 flex gap-7 overflow-x-auto border-b border-line-soft px-[var(--spacing-margin)] md:mx-0 md:px-0">
            {tabs.map((t) => {
              const active = t.slug === tab;
              return (
                <button
                  key={t.slug}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  aria-controls="bestsellers-panel"
                  onClick={() => setTab(t.slug)}
                  className={cn("label relative shrink-0 pb-4 pt-1 transition-colors", active ? "text-espresso" : "text-muted hover:text-espresso")}
                >
                  {t.name}
                  {active && <motion.span layoutId="bestseller-tab" className="absolute inset-x-0 -bottom-px h-px bg-espresso" transition={{ duration: 0.45, ease }} />}
                </button>
              );
            })}
          </div>

          <div id="bestsellers-panel" role="tabpanel" className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-gutter">
            <AnimatePresence mode="popLayout" initial={false}>
              {shown.map((p, i) => (
                <motion.div
                  key={p.slug}
                  layout
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.7, ease, delay: i * 0.06 }}
                >
                  <ProductCard product={p} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </LayoutGroup>

        <div className="mt-14 flex justify-center">
          <ButtonLink href="/shop?sort=bestsellers" variant="outline" arrow>
            Shop all bestsellers
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
