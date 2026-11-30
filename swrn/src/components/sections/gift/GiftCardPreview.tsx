"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { Sparkle } from "@/components/ui/Motifs";
import { ease } from "@/lib/motion";

const prompts = ["A little something to keep.", "I saw these and thought of you.", "For every ordinary Tuesday.", "Happy birthday. Wear them often."];

/** Lets the giver see their note set on the SWRN card (guidelines p.21: "A little something to keep."). */
export function GiftCardPreview() {
  const [text, setText] = useState(prompts[0]);
  const [to, setTo] = useState("");
  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
      <div className="relative mx-auto w-full max-w-md [perspective:1200px]">
        <motion.div
          className="relative aspect-[7/5] bg-ivory-light p-8 shadow-[0_30px_60px_-30px_rgba(48,39,34,0.45)] sm:p-10"
          initial={{ rotateX: 14, rotateZ: -3, y: 20, opacity: 0 }}
          whileInView={{ rotateX: 0, rotateZ: -2, y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.1, ease }}
        >
          <div className="flex h-full flex-col items-center justify-between text-center">
            <Logo className="w-[120px] text-espresso" />
            <div className="w-full">
              {to && <p className="label mb-2 text-[0.625rem] text-muted">For {to}</p>}
              <AnimatePresence mode="wait">
                <motion.p
                  key={text}
                  className="display break-words text-[1.25rem] leading-snug sm:text-[1.5rem]"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease }}
                >
                  {text || " "}
                </motion.p>
              </AnimatePresence>
            </div>
            <div className="flex w-full items-center gap-3 text-champagne">
              <span className="h-px flex-1 bg-current opacity-60" />
              <Sparkle className="h-2.5 w-2.5" />
              <span className="h-px flex-1 bg-current opacity-60" />
            </div>
          </div>
        </motion.div>
      </div>
      <div>
        <p className="label text-champagne-ink">The card</p>
        <h2 className="display mt-4 text-title">
          Say it <em>in your words.</em>
        </h2>
        <p className="mt-5 max-w-md text-body text-muted">
          Add a note to any piece, at no charge. We write it on the SWRN card. Keep it short — there is room
          for a line or two.
        </p>
        <div className="mt-8 space-y-6">
          <label className="block">
            <span className="label text-[0.625rem] text-muted">For (optional)</span>
            <input
              value={to}
              onChange={(e) => setTo(e.target.value.slice(0, 30))}
              placeholder="Her name"
              className="mt-2 block w-full border-b border-espresso/35 bg-transparent py-2 outline-none focus:border-espresso"
            />
          </label>
          <label className="block">
            <span className="label text-[0.625rem] text-muted">Your note</span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, 120))}
              rows={2}
              className="mt-2 block w-full resize-none border-b border-espresso/35 bg-transparent py-2 font-serif text-lg italic outline-none focus:border-espresso"
            />
            <span className="mt-1 block text-right text-[0.6875rem] text-muted">{text.length}/120</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {prompts.map((p) => (
              <button key={p} type="button" onClick={() => setText(p)} className="border border-line-soft px-3 py-1.5 text-[0.75rem] transition-colors hover:border-espresso">
                {p}
              </button>
            ))}
          </div>
          <p className="text-[0.8125rem] text-muted">Choose “Make it a gift” on any product page to add your note to the order.</p>
        </div>
      </div>
    </div>
  );
}
