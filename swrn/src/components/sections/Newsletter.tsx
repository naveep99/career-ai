"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { Sparkle } from "@/components/ui/Motifs";
import { photo } from "@/data/images";
import { ease } from "@/lib/motion";

type State = { status: "idle" | "loading" | "done" | "error"; message?: string };

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setState({ status: "error", message: "Please enter a valid email address." });
      return;
    }
    setState({ status: "loading" });
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) throw new Error(data.message);
      setState({ status: "done" });
    } catch (err) {
      setState({ status: "error", message: (err as Error).message || "Something went wrong. Please try again." });
    }
  };

  return (
    <section className="bg-ivory pb-20 lg:pb-32" aria-labelledby="letters-title">
      <div className="site-container">
        <div className="grid overflow-hidden bg-blush-light lg:grid-cols-12">
          <div className="relative hidden aspect-auto lg:col-span-5 lg:block">
            <Image src={photo.blossomsWide.src} alt="" fill sizes="38vw" className="object-cover object-left" />
          </div>
          <Reveal className="px-6 py-14 sm:px-12 lg:col-span-7 lg:px-20 lg:py-24">
            <p className="label flex items-center gap-3 text-champagne-ink">
              <Sparkle className="h-2.5 w-2.5" /> Letters from SWRN
            </p>
            <h2 id="letters-title" className="display mt-5 text-title">
              A little light, <em>in your inbox.</em>
            </h2>
            <p className="mt-5 max-w-md text-body text-muted">
              New pieces before anyone else, how we wear them, and a note when the next chapter opens. Written rarely, and worth opening.
            </p>

            <AnimatePresence mode="wait" initial={false}>
              {state.status === "done" ? (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease }}
                  className="mt-10 border-t border-espresso/20 pt-6"
                  role="status"
                >
                  <p className="display text-2xl">Thank you. We&rsquo;ll write soon.</p>
                  <p className="mt-2 text-small text-muted">Look out for a letter from SWRN — we keep them short.</p>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={submit} noValidate className="mt-10" exit={{ opacity: 0 }}>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                    <label className="flex-1">
                      <span className="label text-[0.625rem] text-muted">Email address</span>
                      <input
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (state.status === "error") setState({ status: "idle" });
                        }}
                        aria-invalid={state.status === "error"}
                        aria-describedby="letters-msg"
                        placeholder="you@example.com"
                        className="mt-2 block w-full border-b border-espresso/40 bg-transparent py-3 text-body outline-none transition-colors focus:border-espresso"
                      />
                    </label>
                    <Button type="submit" loading={state.status === "loading"} arrow>
                      Join the letters
                    </Button>
                  </div>
                  <p id="letters-msg" className="mt-3 min-h-5 text-[0.8125rem]" role={state.status === "error" ? "alert" : undefined}>
                    {state.status === "error" ? (
                      <span className="text-error">{state.message}</span>
                    ) : (
                      <span className="text-muted">You can unsubscribe at any time. See our privacy policy.</span>
                    )}
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
