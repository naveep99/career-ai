"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { giftOccasions } from "@/data/catalog";
import { products } from "@/data/products";
import { photo } from "@/data/images";
import { Arrow, ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { ProductMedia } from "@/components/product/ProductMedia";
import { cn } from "@/lib/format";
import { ease } from "@/lib/motion";

/** Gifting: the drawer-box reveal (guidelines p.18) and occasion-led discovery. */
export function GiftTeaser() {
  const [hover, setHover] = useState<number | null>(null);
  const occasion = hover !== null ? giftOccasions[hover] : null;
  const preview = occasion ? products.find((p) => p.giftOccasions.includes(occasion.slug) && p.isBestseller) : null;

  return (
    <section className="bg-blush py-20 lg:py-32" aria-labelledby="gift-title">
      <div className="site-container grid gap-12 lg:grid-cols-12 lg:gap-gutter">
        <div className="lg:col-span-6">
          <Reveal>
            <p className="label text-espresso">The gift edit</p>
            <h2 id="gift-title" className="display mt-5 text-title">
              A considered <em>gift.</em>
            </h2>
            <p className="mt-5 max-w-md text-lede text-espresso/80">
              Chosen with her in mind, within a budget, and easy to judge before you order — what is in the box, how it is presented, and
              when it arrives.
            </p>
          </Reveal>

          <ul className="mt-10 border-t border-espresso/25" onMouseLeave={() => setHover(null)}>
            {giftOccasions.map((o, i) => (
              <li key={o.slug} className="border-b border-espresso/25">
                <Link
                  href={`/gift-edit#${o.slug}`}
                  onMouseEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  className="group/link flex items-center justify-between gap-6 py-5"
                >
                  <span className="flex items-baseline gap-5">
                    <span className="w-6 text-[0.6875rem] tabular-nums text-espresso/60">{String(i + 1).padStart(2, "0")}</span>
                    <span
                      className={cn(
                        "display text-[1.625rem] leading-tight transition-[transform,color] duration-500 ease-[var(--ease-swrn)] sm:text-[2rem]",
                        hover === i && "translate-x-2",
                        hover !== null && hover !== i && "text-espresso/45",
                      )}
                    >
                      {o.name}
                    </span>
                  </span>
                  <span className="hidden max-w-[14rem] text-right text-small text-espresso/70 md:block">{o.line}</span>
                  <Arrow className="shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-10">
            <ButtonLink href="/gift-edit" arrow>
              Explore the gift edit
            </ButtonLink>
          </div>
        </div>

        <div className="relative lg:col-span-5 lg:col-start-8">
          <div className="lg:sticky lg:top-28">
          <Reveal className="relative aspect-[4/5] overflow-hidden bg-blush-light" delay={0.1}>
            <Image
              src={photo.packaging.src}
              alt={photo.packaging.alt}
              fill
              sizes="(min-width: 1024px) 38vw, 92vw"
              className={cn(
                "object-cover object-[30%_50%] transition-[transform,opacity] duration-700 ease-[var(--ease-swrn)]",
                preview && "scale-105 opacity-0",
              )}
            />
            <AnimatePresence>
              {preview && (
                <motion.div
                  key={preview.slug}
                  className="absolute inset-0"
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease }}
                >
                  <ProductMedia product={preview} image={preview.images[0]} sizes="38vw" decorative />
                  <p className="absolute inset-x-6 bottom-6 bg-ivory/90 px-4 py-3 text-small">
                    <span className="display text-base">{preview.name}</span>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso/55 to-transparent p-6 pt-20 text-ivory">
              {!preview && (
                <>
                  <p className="label text-ivory/85">In every box</p>
                  <p className="display mt-2 text-2xl">A little something to keep.</p>
                </>
              )}
            </div>
          </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
