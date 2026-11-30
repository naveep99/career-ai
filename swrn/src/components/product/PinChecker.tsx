"use client";

import { Truck } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { checkDelivery, type DeliveryResult } from "@/lib/delivery";
import { ease } from "@/lib/motion";

export function PinChecker() {
  const [pin, setPin] = useState("");
  const [result, setResult] = useState<DeliveryResult | null>(null);
  const [checking, setChecking] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setChecking(true);
    // Simulated latency so the interaction reads as a real check. Replace with the courier API.
    window.setTimeout(() => {
      setResult(checkDelivery(pin));
      setChecking(false);
    }, 450);
  };

  return (
    <div className="border-t border-line-soft pt-6">
      <form onSubmit={submit} className="flex items-end gap-3" noValidate>
        <label className="flex-1">
          <span className="label flex items-center gap-2 text-[0.625rem] text-muted">
            <Truck size={14} strokeWidth={1.25} aria-hidden /> Delivery to your PIN code
          </span>
          <input
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={6}
            value={pin}
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, ""));
              setResult(null);
            }}
            placeholder="e.g. 560001"
            aria-describedby="pin-result"
            aria-invalid={result?.ok === false}
            className="mt-2 block w-full border-b border-espresso/35 bg-transparent py-2 text-body tracking-[0.08em] outline-none focus:border-espresso"
          />
        </label>
        <button type="submit" disabled={pin.length < 6 || checking} className="label link-underline pb-2.5 disabled:opacity-40">
          {checking ? "Checking…" : "Check"}
        </button>
      </form>
      <div id="pin-result" aria-live="polite" className="min-h-6">
        <AnimatePresence mode="wait">
          {result && (
            <motion.p
              key={result.pin + String(result.ok)}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease }}
              className="mt-3 text-[0.8125rem] leading-relaxed"
            >
              {result.ok ? (
                <>
                  We deliver to <strong className="font-medium">{result.pin}</strong> ({result.region}). Estimated{" "}
                  <strong className="font-medium">{result.window}</strong> — your confirmed window is shared at checkout.
                </>
              ) : (
                <span className="text-error">{result.message}</span>
              )}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
