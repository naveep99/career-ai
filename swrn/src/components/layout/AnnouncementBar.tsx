"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { announcements } from "@/content/site";
import { ease } from "@/lib/motion";

/** Slim rotating announcement. Pauses on hover/focus, has a pause control (guidelines p.16). */
export function AnnouncementBar() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const reduce = useReducedMotion();
  const running = !paused && !hovered && !reduce && announcements.length > 1;

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % announcements.length), 5000);
    return () => window.clearInterval(t);
  }, [running]);

  return (
    <div
      className="relative z-[60] bg-slate-deep text-ivory"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <div className="site-container flex h-9 items-center justify-center">
        <p className="label relative h-4 w-full overflow-hidden text-center text-[0.625rem] sm:text-label" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={i}
              className="absolute inset-0 truncate"
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-100%", opacity: 0 }}
              transition={{ duration: 0.5, ease }}
            >
              {announcements[i]}
            </motion.span>
          </AnimatePresence>
        </p>
        {announcements.length > 1 && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="absolute right-[var(--spacing-margin)] hidden p-1 text-mist transition-colors hover:text-ivory sm:block"
            aria-label={paused ? "Play announcements" : "Pause announcements"}
          >
            {paused ? <Play size={12} strokeWidth={1.5} /> : <Pause size={12} strokeWidth={1.5} />}
          </button>
        )}
      </div>
    </div>
  );
}
