"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { moments } from "@/content/home";
import { getProduct } from "@/data/products";
import { ProductMedia } from "@/components/product/ProductMedia";
import { formatPrice, cn } from "@/lib/format";
import { ease } from "@/lib/motion";
import { Arrow } from "@/components/ui/Button";

/**
 * Editorial campaign: one woman, multiple moments. As the day passes the section itself moves
 * from the Light world (ivory) into the Midnight world (slate) — guidelines p.6–7.
 */
export function Moments() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start center", "end end"] });
  const bg = useTransform(scrollYProgress, [0, 0.35, 0.6, 0.78, 0.9], ["#F4E8DE", "#F1E3D7", "#E9D9CD", "#3A4958", "#2F3D4B"]);
  const fg = useTransform(scrollYProgress, [0, 0.74, 0.8], ["#302722", "#302722", "#F4E8DE"]);
  const muted = useTransform(scrollYProgress, [0, 0.74, 0.8], ["#6E625A", "#6E625A", "#B9C0C7"]);
  const evening = active === moments.length - 1;

  return (
    <motion.section
      ref={ref}
      style={{ backgroundColor: bg, color: fg }}
      className="relative"
      aria-labelledby="moments-title"
    >
      <div className="site-container grid gap-y-12 py-20 lg:grid-cols-12 lg:gap-gutter lg:py-0">
        {/* Sticky narrative column */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:flex-col lg:justify-center lg:py-24">
            <p className={cn("label transition-colors duration-700", evening ? "text-champagne" : "text-champagne-ink")}>
              One woman, multiple moments
            </p>
            <h2 id="moments-title" className="display mt-5 text-title">
              For every moment, <em>you become.</em>
            </h2>
            <motion.p style={{ color: muted }} className="mt-6 max-w-sm text-lede">
              One piece, worn from the first coffee to the last course. SWRN is made for the whole day, not only its special hours.
            </motion.p>

            <div className="mt-12 hidden lg:block" aria-hidden>
              <div className="relative h-[5.5rem] overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.p
                    key={active}
                    className="display absolute inset-0 text-[5rem] leading-none tabular-nums"
                    initial={{ y: "100%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    exit={{ y: "-100%", opacity: 0 }}
                    transition={{ duration: 0.8, ease }}
                  >
                    {moments[active].time}
                  </motion.p>
                </AnimatePresence>
              </div>
              <ol className="mt-8 grid max-w-sm grid-cols-4 gap-3">
                {moments.map((m, i) => (
                  <li key={m.time}>
                    <span className="relative block h-px overflow-hidden bg-current/20">
                      <motion.span
                        className="absolute inset-0 origin-left bg-current"
                        animate={{ scaleX: i <= active ? 1 : 0 }}
                        transition={{ duration: 0.7, ease }}
                      />
                    </span>
                    <span className={cn("label mt-3 block text-[0.5625rem] transition-opacity duration-500", i === active ? "opacity-100" : "opacity-45")}>
                      {m.name}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        {/* Scrolling moments */}
        <div className="space-y-20 lg:col-span-6 lg:col-start-7 lg:space-y-0">
          {moments.map((m, i) => {
            const p = getProduct(m.product)!;
            return (
              <motion.article
                key={m.time}
                className="lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:py-20"
                onViewportEnter={() => setActive(i)}
                viewport={{ amount: 0.55 }}
              >
                <motion.div
                  className="relative aspect-[4/5] overflow-hidden sm:aspect-[5/4] lg:aspect-[4/5] xl:aspect-[5/6]"
                  initial={{ clipPath: "inset(12% 8% 12% 8%)", opacity: 0.4 }}
                  whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 1.1, ease }}
                >
                  <motion.div
                    className="absolute inset-0"
                    initial={{ scale: 1.15 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 1.8, ease }}
                  >
                    <Image src={m.image.src} alt={m.image.alt} fill sizes="(min-width: 1024px) 46vw, 92vw" className="object-cover" />
                  </motion.div>
                  <span className="label absolute left-4 top-4 bg-ivory/85 px-2.5 py-1.5 text-[0.625rem] text-espresso lg:hidden">
                    {m.time} · {m.name}
                  </span>
                </motion.div>
                <div className="mt-7 grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
                  <div>
                    <p className="label hidden opacity-70 lg:block">
                      {m.time} · {m.name}
                    </p>
                    <h3 className="display mt-2 text-subhead">{m.title}</h3>
                    <motion.p style={{ color: muted }} className="mt-3 max-w-md text-body">
                      {m.body}
                    </motion.p>
                  </div>
                  <Link
                    href={`/products/${p.slug}`}
                    className="group/link flex items-center gap-4 border-t border-current/20 pt-4 sm:w-60 sm:border-t-0 sm:pt-0"
                  >
                    <span className="relative block h-20 w-16 shrink-0 overflow-hidden">
                      <ProductMedia product={p} image={p.images[0]} sizes="64px" decorative />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="label block text-[0.5625rem] opacity-70">The piece</span>
                      <span className="display mt-1 block text-base leading-snug">{p.name}</span>
                      <span className="mt-0.5 flex items-center justify-between text-[0.8125rem]">
                        {formatPrice(p.price)} <Arrow />
                      </span>
                    </span>
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
