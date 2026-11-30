"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { useHydrated } from "@/lib/useHydrated";
import { ButtonLink, TextLink } from "@/components/ui/Button";
import { Sparkle } from "@/components/ui/Motifs";
import { SplitHeadline } from "@/components/motion/SplitHeadline";
import { photo } from "@/data/images";
import { duration, ease } from "@/lib/motion";
import { introDelay } from "@/lib/intro";

/**
 * Campaign hero. Composition follows the brand-book cover: Deep Slate ground, ivory serif headline,
 * the Light-world portrait held by one strong arch (seven columns image, five copy — guidelines p.16).
 * Signature line "In your own light." is used once, here (p.21).
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const hydrated = useHydrated();
  const delay = hydrated ? introDelay() : null;

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "12%"]);
  const copyY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "-18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, reduce ? 1 : 0.2]);

  const d = delay ?? 0;
  const ready = delay !== null;

  return (
    <section
      ref={ref}
      aria-label="In your own light"
      className="relative -mt-[var(--header-h)] overflow-hidden bg-slate text-ivory"
    >
      <div className="site-container grid min-h-[100svh] grid-cols-1 items-end gap-y-8 pb-10 pt-[calc(var(--header-h)+1.25rem)] lg:min-h-[max(100svh,46rem)] lg:grid-cols-12 lg:items-center lg:gap-gutter lg:pb-0 lg:pt-[var(--header-h)]">
        {/* Image: seven columns, arch-framed */}
        <div className="relative order-1 mx-auto w-full max-w-[34rem] lg:order-2 lg:col-span-7 lg:col-start-6 lg:mx-0 lg:max-w-none lg:self-end">
          <div className="relative mx-auto aspect-[4/5] w-[86%] sm:w-[72%] lg:aspect-auto lg:h-[calc(100svh-var(--header-h)-2.5rem)] lg:max-h-[54rem] lg:min-h-[38rem] lg:w-[min(100%,40rem)]">
            {/* Nested champagne arches trace in around the frame (p.14, p.16) */}
            <svg
              viewBox="0 0 400 600"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -inset-x-[7%] -top-[5%] bottom-0 z-0 h-[105%] w-[114%] text-champagne"
              fill="none"
              stroke="currentColor"
              aria-hidden
            >
              {[0, 1].map((i) => (
                <motion.path
                  key={i}
                  d={`M${8 + i * 12} 600 V${200 + i * 6} A${192 - i * 12} ${192 - i * 12} 0 0 1 ${392 - i * 12} ${200 + i * 6} V600`}
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                  strokeOpacity={i === 0 ? 0.7 : 0.35}
                  initial={{ pathLength: 0 }}
                  animate={ready ? { pathLength: 1 } : undefined}
                  transition={{ duration: duration.line + 0.3, ease, delay: d + 0.5 + i * 0.12 }}
                />
              ))}
            </svg>
            <motion.div
              className="arch absolute inset-0 z-10 overflow-hidden bg-slate-deep"
              initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
              animate={ready ? { clipPath: "inset(0% 0% 0% 0%)" } : undefined}
              transition={{ duration: duration.arch, ease, delay: d + 0.1 }}
            >
              <motion.div className="absolute inset-0" style={{ y: imgY }}>
                <motion.div
                  className="absolute inset-0"
                  initial={{ scale: 1.14 }}
                  animate={ready ? { scale: 1 } : undefined}
                  transition={{ duration: 2.2, ease, delay: d + 0.1 }}
                >
                  <Image
                    src={photo.lightPortrait.src}
                    alt={photo.lightPortrait.alt}
                    fill
                    preload
                    quality={85}
                    sizes="(min-width: 1024px) 40rem, 86vw"
                    className="object-cover object-[50%_30%]"
                  />
                </motion.div>
              </motion.div>
            </motion.div>
            <motion.span
              className="absolute -right-1 top-[9%] z-20 text-champagne lg:-right-6"
              initial={{ opacity: 0, scale: 0.4, rotate: -45 }}
              animate={ready ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
              transition={{ duration: 0.9, ease, delay: d + 1.5 }}
              aria-hidden
            >
              <Sparkle className="h-5 w-5" />
            </motion.span>
          </div>
        </div>

        {/* Copy: five columns */}
        <motion.div style={{ y: copyY, opacity: fade }} className="relative z-10 order-2 lg:order-1 lg:col-span-5 lg:pb-[6vh]">
          <motion.p
            className="label text-champagne"
            initial={{ opacity: 0, y: 10 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.7, ease, delay: d + 0.2 }}
          >
            The launch edit · Chapter I
          </motion.p>
          {ready ? (
            <SplitHeadline
              lines={["In your", "*own light.*"]}
              className="display mt-5 text-hero text-ivory"
              delay={d + 0.3}
              immediate
            />
          ) : (
            <h1 className="display mt-5 text-hero text-ivory opacity-0">In your own light.</h1>
          )}
          <motion.p
            className="mt-6 max-w-[26rem] text-lede text-ivory/85"
            initial={{ opacity: 0, y: 14 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: duration.reveal, ease, delay: d + 0.95 }}
          >
            Jewellery to wear to work on a Tuesday, and on to dinner after. Cubic zirconia that catches the light, from ₹1,199.
          </motion.p>
          <motion.div
            className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4"
            initial={{ opacity: 0, y: 14 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: duration.reveal, ease, delay: d + 1.15 }}
          >
            <ButtonLink href="/shop" variant="light" arrow>
              Shop jewellery
            </ButtonLink>
            <TextLink href="/our-story" className="text-ivory">
              Discover our story
            </TextLink>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll cue */}
      <motion.div
        className="absolute bottom-6 left-[var(--spacing-margin)] hidden items-center gap-4 lg:flex"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : undefined}
        transition={{ duration: 0.8, delay: d + 1.6 }}
        aria-hidden
      >
        <span className="relative block h-12 w-px overflow-hidden bg-ivory/20">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[scroll-cue_2.4s_var(--ease-swrn-inout)_3] bg-champagne" />
        </span>
        <span className="label text-[0.625rem] text-mist">Scroll</span>
      </motion.div>
    </section>
  );
}
