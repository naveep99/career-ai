"use client";

import Link from "next/link";
import { ChevronDown, X } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Drawer } from "@/components/ui/Drawer";
import { Logo } from "@/components/ui/Logo";
import { Sparkle } from "@/components/ui/Motifs";
import { categories, collections } from "@/data/catalog";
import { footerNav, primaryNav } from "@/content/site";
import { ease } from "@/lib/motion";

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [expanded, setExpanded] = useState<string | null>("Shop");

  return (
    <Drawer open={open} onClose={onClose} side="left" label="Menu">
      <div className="flex h-[var(--header-h)] shrink-0 items-center justify-between border-b border-line-soft px-5">
        <Logo className="w-[120px] text-slate" />
        <button type="button" onClick={onClose} className="-mr-2 p-2" aria-label="Close menu" data-autofocus>
          <X size={22} strokeWidth={1.25} />
        </button>
      </div>
      <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-5 pb-10 pt-4">
        <ul>
          {primaryNav.map((item, i) => {
            const sub =
              item.mega === "shop"
                ? [{ label: "Shop all", href: "/shop" }, ...categories.map((c) => ({ label: c.name, href: `/shop/${c.slug}` }))]
                : item.mega === "collections"
                  ? collections.map((c) => ({ label: c.name, href: `/collections/${c.slug}` }))
                  : null;
            const isOpen = expanded === item.label;
            return (
              <motion.li
                key={item.href}
                className="border-b border-line-soft"
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, ease, delay: 0.15 + i * 0.05 }}
              >
                {sub ? (
                  <>
                    <button
                      type="button"
                      className="flex w-full items-center justify-between py-4 text-left"
                      aria-expanded={isOpen}
                      onClick={() => setExpanded(isOpen ? null : item.label)}
                    >
                      <span className="display text-[1.75rem] leading-tight">{item.label}</span>
                      <ChevronDown
                        size={18}
                        strokeWidth={1.25}
                        className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    <div className={`grid transition-[grid-template-rows] duration-500 ease-[var(--ease-swrn)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <ul className="overflow-hidden" inert={!isOpen}>
                        {sub.map((s) => (
                          <li key={s.href}>
                            <Link href={s.href} onClick={onClose} className="block py-2 pl-1 text-body text-espresso/85">
                              {s.label}
                            </Link>
                          </li>
                        ))}
                        <li className="h-4" aria-hidden />
                      </ul>
                    </div>
                  </>
                ) : (
                  <Link href={item.href} onClick={onClose} className="display block py-4 text-[1.75rem] leading-tight">
                    {item.label}
                  </Link>
                )}
              </motion.li>
            );
          })}
        </ul>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-2 text-small text-muted">
          <Link href="/account" onClick={onClose} className="py-1.5">
            Account
          </Link>
          <Link href="/account#wishlist" onClick={onClose} className="py-1.5">
            Wishlist
          </Link>
          {footerNav[2].links.map((l) => (
            <Link key={l.href} href={l.href} onClick={onClose} className="py-1.5">
              {l.label}
            </Link>
          ))}
        </div>
        <div className="mt-10 flex items-center gap-3 text-champagne-ink">
          <Sparkle className="h-2.5 w-2.5" />
          <p className="display italic text-lg">In your own light.</p>
        </div>
      </nav>
    </Drawer>
  );
}
