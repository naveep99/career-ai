"use client";

import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Check, Gift } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/data/types";
import { categories, collections, finishLabel } from "@/data/catalog";
import { getProduct, relatedTo } from "@/data/products";
import { photo } from "@/data/images";
import { useBag } from "@/store/bag";
import { useRecent } from "@/store/recent";
import { formatPrice, cn } from "@/lib/format";
import { ease } from "@/lib/motion";
import { Button } from "@/components/ui/Button";
import { Accordion } from "@/components/ui/Accordion";
import { Breadcrumbs } from "@/components/ui/PageIntro";
import { Sparkle } from "@/components/ui/Motifs";
import { Gallery } from "./Gallery";
import { QtyStepper } from "./QtyStepper";
import { PinChecker } from "./PinChecker";
import { WishlistButton } from "./WishlistButton";
import { ProductCard } from "./ProductCard";
import { ProductMedia } from "./ProductMedia";

export function ProductDetail({ product: p }: { product: Product }) {
  const add = useBag((s) => s.add);
  const pushRecent = useRecent((s) => s.push);
  const [qty, setQty] = useState(1);
  const [gift, setGift] = useState(false);
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "adding" | "added">("idle");
  const [showSticky, setShowSticky] = useState(false);
  const cta = useRef<HTMLDivElement>(null);

  const category = categories.find((c) => c.slug === p.category)!;
  const collection = collections.find((c) => c.slug === p.collection)!;

  useEffect(() => {
    pushRecent(p.slug);
  }, [p.slug, pushRecent]);

  // Sticky mobile CTA appears once the main button scrolls out of view.
  useEffect(() => {
    const el = cta.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowSticky(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const addToBag = () => {
    if (state === "adding") return;
    setState("adding");
    window.setTimeout(() => {
      add(p.slug, qty, { giftWrap: gift, giftNote: gift ? note.trim() || undefined : undefined });
      setState("added");
      window.setTimeout(() => setState("idle"), 2200);
    }, 450);
  };

  const specs: [string, React.ReactNode][] = [
    ["Base", p.base],
    ["Stone", p.stone ?? "None — polished metal"],
    ["Finish", finishLabel[p.finish]],
    ["Category", category.singular],
    ["Collection", collection.name],
    ["Item code", p.code],
    [
      "Size and fastening",
      <>
        Confirmed before launch —{" "}
        <Link href="/help/contact" className="underline underline-offset-2">
          ask us
        </Link>
      </>,
    ],
  ];

  return (
    <>
      <div className="site-container pt-6 lg:pt-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Shop", href: "/shop" },
            { label: category.name, href: `/shop/${category.slug}` },
            { label: p.name },
          ]}
        />
      </div>

      <div className="site-container mt-6 grid gap-10 lg:mt-8 lg:grid-cols-12 lg:gap-gutter">
        <div className="lg:col-span-7">
          <Gallery product={p} />
        </div>

        <div className="lg:col-span-4 lg:col-start-9">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>
              <Link href={`/collections/${collection.slug}`} className="label link-underline text-champagne-ink">
                {collection.name}
              </Link>
              <h1 className="display mt-4 text-[2.25rem] leading-[1.08] sm:text-[2.75rem]">{p.name}</h1>
              <div className="mt-4 flex items-baseline justify-between gap-4">
                <p className="text-lede font-medium tabular-nums">{formatPrice(p.price)}</p>
                <p className="text-[0.75rem] text-muted">Inclusive of taxes</p>
              </div>
              <p className="display mt-6 text-xl italic leading-snug text-espresso/90">{p.tagline}</p>
              <p className="mt-4 text-body text-muted">{p.description}</p>

              <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[0.8125rem]">
                <div className="flex items-center gap-2">
                  <dt className="sr-only">Finish</dt>
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-espresso/15"
                    aria-hidden
                    style={{
                      background:
                        p.finish === "yellow-gold-tone"
                          ? "linear-gradient(135deg,#B8894B,#F3DDAE,#C9A066)"
                          : "linear-gradient(135deg,#A5ADB6,#F7F9FB,#C3C9D0)",
                    }}
                  />
                  <dd>{finishLabel[p.finish]}</dd>
                </div>
                {p.stone && (
                  <div className="flex items-center gap-2">
                    <dt className="sr-only">Stone</dt>
                    <Sparkle className="h-2.5 w-2.5 text-champagne-ink" />
                    <dd>{p.stone}</dd>
                  </div>
                )}
                <div>
                  <dt className="sr-only">Base</dt>
                  <dd>{p.base} base</dd>
                </div>
              </dl>
            </motion.div>

            <div className="mt-8 space-y-5">
              <div className="flex items-center gap-4">
                <QtyStepper value={qty} onChange={setQty} label="Quantity" />
                <WishlistButton slug={p.slug} name={p.name} className="h-12 w-12 border border-espresso/30" />
              </div>

              <div className="border border-line-soft bg-ivory-light p-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} className="mt-1 h-4 w-4 accent-slate" />
                  <span>
                    <span className="flex items-center gap-2 text-small font-medium">
                      <Gift size={15} strokeWidth={1.25} aria-hidden /> Make it a gift
                    </span>
                    <span className="mt-0.5 block text-[0.8125rem] text-muted">
                      We&rsquo;ll write your note on the SWRN card, at no charge.
                    </span>
                  </span>
                </label>
                <AnimatePresence initial={false}>
                  {gift && (
                    <motion.label
                      className="block overflow-hidden"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease }}
                    >
                      <span className="sr-only">Gift note</span>
                      <textarea
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        maxLength={120}
                        rows={2}
                        placeholder="A little something to keep. I saw these and thought of you."
                        className="mt-4 block w-full resize-none border-b border-espresso/30 bg-transparent py-1 font-serif text-base italic outline-none focus:border-espresso"
                      />
                      <span className="mt-1 block text-right text-[0.6875rem] text-muted">{note.length}/120</span>
                    </motion.label>
                  )}
                </AnimatePresence>
              </div>

              <div ref={cta}>
                <Button onClick={addToBag} loading={state === "adding"} className="w-full" aria-live="polite">
                  {state === "added" ? (
                    <span className="flex items-center gap-2">
                      <Check size={16} strokeWidth={1.5} /> Added to your bag
                    </span>
                  ) : (
                    `Add to bag · ${formatPrice(p.price * qty)}`
                  )}
                </Button>
              </div>
            </div>

            <div className="mt-8">
              <PinChecker />
            </div>

            <div className="mt-8">
              <Accordion
                items={[
                  {
                    title: "Details and specifications",
                    content: (
                      <dl className="divide-y divide-line-soft">
                        {specs.map(([k, v]) => (
                          <div key={k} className="grid grid-cols-[8.5rem_1fr] gap-4 py-2.5">
                            <dt className="text-espresso">{k}</dt>
                            <dd>{v}</dd>
                          </div>
                        ))}
                      </dl>
                    ),
                  },
                  {
                    title: "Materials and care",
                    content: (
                      <>
                        <p>
                          {p.base} base{p.stone ? ` set with ${p.stone.toLowerCase()}` : ""}, in a {finishLabel[p.finish].toLowerCase()} finish. We
                          describe colour, not plating composition.
                        </p>
                        <ul className="mt-3 space-y-1.5">
                          <li>— Keep away from water.</li>
                          <li>— Avoid direct contact with perfumes.</li>
                          <li>— Store in the pouch provided.</li>
                        </ul>
                        <Link href="/help/jewellery-care" className="mt-3 inline-block underline underline-offset-2">
                          Full care guide
                        </Link>
                      </>
                    ),
                  },
                  {
                    title: "Packaging and delivery",
                    content: (
                      <>
                        <p>
                          Presented in the SWRN slate drawer box with a blush insert, a pouch for daily storage and travel, a brand card and a care card.
                        </p>
                        <p className="mt-3">
                          We deliver across India. Check your PIN code above for an estimated window.{" "}
                          <Link href="/help/shipping-returns" className="underline underline-offset-2">
                            Shipping and returns
                          </Link>
                        </p>
                      </>
                    ),
                  },
                  { title: "How to wear it", content: <p>{p.styling}</p> },
                ]}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile sticky add-to-bag */}
      <AnimatePresence>
        {showSticky && (
          <motion.div
            className="fixed inset-x-0 bottom-0 z-40 border-t border-line-soft bg-ivory/97 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:hidden"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.45, ease }}
          >
            <div className="flex items-center gap-3">
              <span className="relative block h-14 w-11 shrink-0 overflow-hidden">
                <ProductMedia product={p} image={p.images[0]} sizes="44px" decorative />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-serif text-base">{p.name}</p>
                <p className="text-[0.8125rem] tabular-nums text-muted">{formatPrice(p.price)}</p>
              </div>
              <Button onClick={addToBag} loading={state === "adding"} className="min-h-11 px-5">
                {state === "added" ? "Added" : "Add to bag"}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <InTheBox />
      <Recommendations product={p} />
    </>
  );
}

function InTheBox() {
  const parts = ["Slate drawer box", "Blush insert", "Pouch for storage and travel", "SWRN brand card", "Care card"];
  return (
    <section className="mt-24 bg-blush-light lg:mt-32" aria-labelledby="box-title">
      <div className="site-container grid gap-10 py-16 lg:grid-cols-12 lg:items-center lg:gap-gutter lg:py-24">
        <div className="relative aspect-[16/10] overflow-hidden lg:col-span-7">
          <Image src={photo.packaging.src} alt={photo.packaging.alt} fill sizes="(min-width: 1024px) 56vw, 92vw" className="object-cover" />
        </div>
        <div className="lg:col-span-4 lg:col-start-9">
          <p className="label text-champagne-ink">The drawer-box reveal</p>
          <h2 id="box-title" className="display mt-4 text-subhead">
            What arrives, <em>exactly.</em>
          </h2>
          <ol className="mt-8 space-y-3">
            {parts.map((part, i) => (
              <li key={part} className="flex items-baseline gap-4 border-b border-espresso/15 pb-3 text-small">
                <span className="w-5 text-[0.6875rem] tabular-nums text-muted">{String(i + 1).padStart(2, "0")}</span>
                {part}
              </li>
            ))}
          </ol>
          <p className="display mt-8 text-lg italic text-espresso/85">“A little something to keep.”</p>
        </div>
      </div>
    </section>
  );
}

function Recommendations({ product }: { product: Product }) {
  const recent = useRecent((s) => s.slugs);
  const viewed = recent
    .filter((s) => s !== product.slug)
    .map(getProduct)
    .filter((x): x is Product => Boolean(x))
    .slice(0, 4);
  return (
    <>
      <Related slug={product.slug} />
      {viewed.length > 0 && (
        <section className="site-container pb-24 lg:pb-32" aria-labelledby="recent-title">
          <div className="flex items-end justify-between border-t border-line-soft pt-12">
            <h2 id="recent-title" className="display text-subhead">
              Recently <em>viewed</em>
            </h2>
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 lg:gap-x-gutter">
            {viewed.map((v) => (
              <li key={v.slug}>
                <ProductCard product={v} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}


function Related({ slug }: { slug: string }) {
  const items = relatedTo(slug, 4);
  return (
    <section className="site-container py-24 lg:py-32" aria-labelledby="related-title">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="label text-champagne-ink">Complete the look</p>
          <h2 id="related-title" className="display mt-4 text-title">
            Worn <em>together.</em>
          </h2>
        </div>
        <Link href="/shop" className="label link-underline">
          Shop all jewellery
        </Link>
      </div>
      <ul className={cn("mt-10 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-gutter")}>
        {items.map((r) => (
          <li key={r.slug}>
            <ProductCard product={r} />
          </li>
        ))}
      </ul>
    </section>
  );
}
