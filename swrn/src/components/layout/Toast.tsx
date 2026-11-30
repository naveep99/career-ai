"use client";

import { AnimatePresence, motion } from "motion/react";
import { useUI } from "@/store/ui";
import { ease } from "@/lib/motion";

export function Toast() {
  const visible = useUI((s) => s.toast);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex justify-center px-5" aria-live="polite" role="status">
      <AnimatePresence>
        {visible && (
          <motion.p
            key={visible.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.45, ease }}
            className="bg-slate px-5 py-3 text-small text-ivory shadow-lg"
          >
            {visible.text}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
