"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionProps } from "motion/react";
import { useRef, type ReactNode } from "react";
import { duration, ease, stagger } from "@/lib/motion";
import { cn } from "@/lib/format";

type Tag = "div" | "section" | "li" | "p" | "h2" | "span" | "figure" | "article" | "header";

/** Fade-and-rise as the element enters the viewport. Once only. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
  as = "div",
  amount = 0.25,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: Tag;
  amount?: number;
}) {
  const M = motion[as] as typeof motion.div;
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: duration.reveal, ease, delay }}
    >
      {children}
    </M>
  );
}

/** Staggers direct <RevealItem> children. */
export function RevealGroup({ children, className, as = "div", delay = 0 }: { children: ReactNode; className?: string; as?: Tag; delay?: number }) {
  const M = motion[as] as typeof motion.div;
  return (
    <M
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
    >
      {children}
    </M>
  );
}

export function RevealItem({ children, className, as = "div" }: { children: ReactNode; className?: string; as?: Tag }) {
  const M = motion[as] as typeof motion.div;
  return (
    <M
      className={className}
      variants={{
        hidden: { opacity: 0, y: 24 },
        show: { opacity: 1, y: 0, transition: { duration: duration.reveal, ease } },
      }}
    >
      {children}
    </M>
  );
}

/**
 * The arch reveal (guidelines p.16: 600–900ms). The frame opens upward from its base
 * while the image settles from a slight scale.
 */
export function ArchReveal({
  children,
  className,
  delay = 0,
  arch = true,
  immediate = false,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  arch?: boolean;
  immediate?: boolean;
}) {
  // The observer sits on the unclipped wrapper (a fully clipped element never reports as visible);
  // the arch shape comes from border-radius, and only a plain inset is animated.
  const trigger: MotionProps = immediate
    ? { initial: "hidden", animate: "show" }
    : { initial: "hidden", whileInView: "show", viewport: { once: true, amount: 0.15 } };
  return (
    <motion.div className={cn(arch && "arch", "overflow-hidden", className)} {...trigger}>
      <motion.div
        className="relative h-full w-full"
        variants={{
          hidden: { clipPath: "inset(100% 0% 0% 0%)" },
          show: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: duration.arch, ease, delay } },
        }}
      >
        <motion.div
          className="relative h-full w-full"
          variants={{ hidden: { scale: 1.12 }, show: { scale: 1, transition: { duration: duration.arch + 0.5, ease, delay } } }}
        >
          {children}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** Subtle vertical parallax for imagery. Disabled for reduced motion. */
export function Parallax({ children, className, distance = 60 }: { children: ReactNode; className?: string; distance?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-distance / 2, distance / 2]);
  return (
    <div ref={ref} className={className} style={{ overflow: "hidden" }}>
      <motion.div style={{ y, height: `calc(100% + ${distance}px)`, marginTop: -distance / 2 }} className="relative w-full">
        {children}
      </motion.div>
    </div>
  );
}

/** Traces a champagne hairline over ~1.1s (guidelines p.16: 700–1,100ms). */
export function LineRule({ className, delay = 0 }: { className?: string; delay?: number }) {
  return (
    <motion.span
      aria-hidden
      className={cn("block h-px origin-left bg-current", className)}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: duration.line, ease, delay }}
    />
  );
}
