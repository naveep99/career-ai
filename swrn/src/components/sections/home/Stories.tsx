"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { stories } from "@/content/home";
import { getProduct } from "@/data/products";
import { ArchLines, Sparkle } from "@/components/ui/Motifs";
import { Reveal } from "@/components/motion/Reveal";
import { ProductMedia } from "@/components/product/ProductMedia";
import { ease } from "@/lib/motion";

/** Social proof, set as editorial pull-quotes framed by the arch. User-paced — no autoplay. */
export function Stories() {
  const [i, setI] = useState(0);
  const s = stories[i];
  const p = getProduct(s.product)!;
  const go = (d: number) => setI((n) => (n + d + stories.length) % stories.length);

  return (
    <section className="relative overflow-hidden bg-ivory py-20 lg:py-32" aria-labelledby="stories-title" aria-roledescription="carousel">
      <ArchLines className="pointer-events-none absolute left-1/2 top-10 h-[34rem] w-[30rem] -translate-x-1/2 text-champagne/45 lg:h-[40rem] lg:w-[36rem]" />
      <div className="site-container relative">
        <Reveal className="text-center">
          <p className="label flex items-center justify-center gap-3 text-champagne-ink">
            <Sparkle className="h-2.5 w-2.5" /> Worn on ordinary days
          </p>
          <h2 id="stories-title" className="sr-only">
            Stories from the people who wear SWRN
          </h2>
        </Reveal>

        <div className="mx-auto mt-10 min-h-[17rem] max-w-4xl text-center sm:min-h-[14rem]" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.figure
              key={i}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.7, ease }}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${stories.length}`}
            >
              <blockquote className="display text-[1.75rem] leading-[1.3] sm:text-[2.5rem] lg:text-[3rem]">
                <span aria-hidden className="text-champagne">
                  “
                </span>
                {s.quote}
                <span aria-hidden className="text-champagne">
                  ”
                </span>
              </blockquote>
              <figcaption className="mt-10 flex flex-col items-center gap-5 sm:flex-row sm:justify-center">
                <span className="text-center sm:text-right">
                  <span className="label block text-espresso">{s.persona}</span>
                  <span className="mt-1 block text-small text-muted">{s.context}</span>
                </span>
                <span className="hidden h-10 w-px bg-line-soft sm:block" aria-hidden />
                <Link href={`/products/${p.slug}`} className="group/link flex items-center gap-3 text-left">
                  <span className="relative block h-14 w-11 overflow-hidden">
                    <ProductMedia product={p} image={p.images[0]} sizes="44px" decorative />
                  </span>
                  <span className="display link-underline text-base">{p.name}</span>
                </Link>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>

        <div className="mt-12 flex items-center justify-center gap-6">
          <button type="button" onClick={() => go(-1)} className="flex h-11 w-11 items-center justify-center border border-line-soft transition-colors hover:border-espresso" aria-label="Previous story">
            <ChevronLeft size={18} strokeWidth={1.25} />
          </button>
          <div className="flex gap-2.5">
            {stories.map((_, n) => (
              <button
                key={n}
                type="button"
                onClick={() => setI(n)}
                aria-label={`Story ${n + 1}`}
                aria-current={n === i}
                className="group flex h-6 items-center"
              >
                <span className={`block h-px transition-all duration-500 ${n === i ? "w-10 bg-espresso" : "w-5 bg-espresso/30 group-hover:bg-espresso/60"}`} />
              </button>
            ))}
          </div>
          <button type="button" onClick={() => go(1)} className="flex h-11 w-11 items-center justify-center border border-line-soft transition-colors hover:border-espresso" aria-label="Next story">
            <ChevronRight size={18} strokeWidth={1.25} />
          </button>
        </div>
        <p className="mx-auto mt-10 max-w-md text-center text-[0.75rem] leading-relaxed text-muted">
          Illustrative moments drawn from our launch research. Verified customer reviews will appear here once SWRN pieces are in hands.
        </p>
      </div>
    </section>
  );
}
