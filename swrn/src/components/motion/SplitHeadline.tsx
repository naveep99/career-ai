"use client";

import { motion } from "motion/react";
import { Fragment } from "react";
import { duration, ease } from "@/lib/motion";

/**
 * Staggered word reveal for display headlines. Each word rises from behind a line mask.
 * `lines` are rendered on separate lines; wrap an italic phrase in *asterisks*.
 * Screen readers get the plain sentence once.
 */
export function SplitHeadline({
  lines,
  className,
  as: Tag = "h1",
  delay = 0,
  immediate = false,
}: {
  lines: string[];
  className?: string;
  as?: "h1" | "h2" | "p";
  delay?: number;
  immediate?: boolean;
}) {
  const plain = lines.join(" ").replace(/\*/g, "");
  let index = 0;
  const trigger = immediate ? { animate: "show" } : { whileInView: "show", viewport: { once: true, amount: 0.5 } };
  return (
    <Tag className={className} aria-label={plain}>
      <motion.span aria-hidden initial="hidden" {...trigger} className="block">
        {lines.map((line, li) => {
          const parts = line.split(/(\*[^*]+\*)/).filter(Boolean);
          return (
            <span key={li} className="block">
              {parts.map((part, pi) => {
                const italic = part.startsWith("*");
                const words = part.replace(/\*/g, "").split(" ").filter(Boolean);
                return (
                  <Fragment key={pi}>
                    {words.map((w, wi) => {
                      const i = index++;
                      return (
                        <Fragment key={wi}>
                          <span className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
                            <motion.span
                              className={italic ? "inline-block italic" : "inline-block"}
                              variants={{
                                hidden: { y: "105%" },
                                show: { y: "0%", transition: { duration: duration.reveal + 0.2, ease, delay: delay + i * 0.07 } },
                              }}
                            >
                              {w}
                            </motion.span>
                          </span>{" "}
                        </Fragment>
                      );
                    })}
                  </Fragment>
                );
              })}
            </span>
          );
        })}
      </motion.span>
    </Tag>
  );
}
