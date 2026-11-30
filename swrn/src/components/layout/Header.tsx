"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Search, ShoppingBag, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { primaryNav } from "@/content/site";
import { categories, collections } from "@/data/catalog";
import { products } from "@/data/products";
import { photo } from "@/data/images";
import { useBag, bagTotals } from "@/store/bag";
import { useUI } from "@/store/ui";
import { cn } from "@/lib/format";
import { ease } from "@/lib/motion";
import { MobileMenu } from "./MobileMenu";

/** Routes whose first section is a dark, full-bleed hero the header can sit over. */
const OVERLAY_ROUTES = new Set(["/", "/our-story"]);

type Mega = "shop" | "collections" | null;

export function Header() {
  const pathname = usePathname();
  const overlayRoute = OVERLAY_ROUTES.has(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mega, setMega] = useState<Mega>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const panel = useUI((s) => s.panel);
  const setPanel = useUI((s) => s.setPanel);

  const lines = useBag((s) => s.lines);
  const pulse = useBag((s) => s.pulse);
  const openBag = useBag((s) => s.open);
  const { count } = bagTotals(lines);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 420);
        last = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mega menu when the route changes (state adjusted during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMega(null);
  }

  const openMega = (m: Mega) => {
    window.clearTimeout(closeTimer.current);
    setMega(m);
  };
  const scheduleClose = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMega(null), 140);
  };

  const solid = !overlayRoute || scrolled || mega !== null;

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 transition-[transform,background-color,color,border-color] duration-500 ease-[var(--ease-swrn)]",
          solid ? "border-b border-line-soft bg-ivory text-espresso" : "border-b border-transparent bg-transparent text-ivory",
          hidden && mega === null && "-translate-y-full",
        )}
        onMouseLeave={scheduleClose}
        onKeyDown={(e) => e.key === "Escape" && setMega(null)}
      >
        <div className="site-container grid h-[var(--header-h)] grid-cols-[1fr_auto_1fr] items-center gap-4">
          {/* Left: mobile menu / desktop nav */}
          <div className="flex items-center">
            <button
              type="button"
              className="-ml-2 p-2 lg:hidden"
              aria-label="Open menu"
              aria-expanded={panel === "menu"}
              onClick={() => setPanel("menu")}
            >
              <Menu size={22} strokeWidth={1.25} />
            </button>
            <nav aria-label="Primary" className="hidden lg:block">
              <ul className="flex items-center gap-7 xl:gap-9">
                {primaryNav.map((item) => {
                  const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href + "/"));
                  return (
                    <li
                      key={item.href}
                      onMouseEnter={() => (item.mega ? openMega(item.mega) : scheduleClose())}
                      onFocus={() => (item.mega ? openMega(item.mega) : setMega(null))}
                    >
                      <Link
                        href={item.href}
                        className="link-underline label whitespace-nowrap py-2 text-[0.6875rem]"
                        aria-current={active ? "page" : undefined}
                        aria-haspopup={item.mega ? "true" : undefined}
                        aria-expanded={item.mega ? mega === item.mega : undefined}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          {/* Centre: wordmark, never below 120px wide (guidelines p.10) */}
          <Link href="/" aria-label="SWRN home" className="block py-2" onFocus={() => setMega(null)}>
            <Logo
              className={cn(
                "w-[120px] transition-colors duration-500 lg:w-[132px]",
                solid ? "text-slate" : "text-champagne",
              )}
            />
          </Link>

          {/* Right: utilities */}
          <div className="flex items-center justify-end gap-1 sm:gap-2" onFocus={() => setMega(null)}>
            <button
              type="button"
              className="group flex items-center gap-2 p-2"
              aria-label="Search"
              onClick={() => setPanel("search")}
            >
              <Search size={20} strokeWidth={1.25} />
              <span className="label hidden text-[0.6875rem] xl:inline">Search</span>
            </button>
            <Link href="/account" className="hidden p-2 sm:block" aria-label="Account and wishlist">
              <User size={20} strokeWidth={1.25} />
            </Link>
            <button
              type="button"
              className="relative -mr-2 flex items-center p-2"
              aria-label={`Shopping bag, ${count} ${count === 1 ? "item" : "items"}`}
              onClick={openBag}
            >
              <ShoppingBag size={20} strokeWidth={1.25} />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={pulse}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: [1.35, 1], opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    transition={{ duration: 0.45, ease }}
                    className={cn(
                      "absolute right-0 top-0.5 flex h-[1.05rem] min-w-[1.05rem] items-center justify-center rounded-full px-1 text-[0.625rem] font-medium leading-none",
                      solid ? "bg-slate text-ivory" : "bg-champagne text-slate-deep",
                    )}
                    aria-hidden
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mega && (
            <motion.div
              key="mega"
              className="absolute inset-x-0 top-full hidden overflow-hidden border-b border-line-soft bg-ivory text-espresso lg:block"
              initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
              animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
              exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
              transition={{ duration: 0.5, ease }}
              onMouseEnter={() => openMega(mega)}
              onMouseLeave={scheduleClose}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={mega}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease, delay: 0.08 }}
                >
                  {mega === "shop" ? <ShopMega /> : <CollectionsMega />}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
      <AnimatePresence>
        {mega && (
          <motion.div
            className="fixed inset-0 z-40 hidden bg-espresso/20 lg:block"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            onMouseEnter={scheduleClose}
            aria-hidden
          />
        )}
      </AnimatePresence>
      <MobileMenu open={panel === "menu"} onClose={() => setPanel(null)} />
    </>
  );
}

function ShopMega() {
  return (
    <div className="site-container grid grid-cols-12 gap-gutter py-10">
      <div className="col-span-3">
        <p className="label mb-5 text-muted">Jewellery</p>
        <ul className="space-y-3">
          <li>
            <Link href="/shop" className="display link-underline text-2xl">
              Shop all
            </Link>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <Link href={`/shop/${c.slug}`} className="display link-underline text-2xl">
                {c.name}
              </Link>
              <span className="ml-2 align-top text-[0.6875rem] text-muted">
                {products.filter((p) => p.category === c.slug).length}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="col-span-3">
        <p className="label mb-5 text-muted">Discover</p>
        <ul className="space-y-3 text-small">
          <li>
            <Link href="/new-arrivals" className="link-underline">
              New arrivals
            </Link>
          </li>
          <li>
            <Link href="/shop?sort=bestsellers" className="link-underline">
              Bestsellers
            </Link>
          </li>
          <li>
            <Link href="/shop?max=1500" className="link-underline">
              Under ₹1,500
            </Link>
          </li>
          <li>
            <Link href="/shop?finish=white-gold-tone" className="link-underline">
              White gold-tone
            </Link>
          </li>
          <li>
            <Link href="/gift-edit" className="link-underline">
              The gift edit
            </Link>
          </li>
        </ul>
      </div>
      <MegaFeature
        href="/shop/earrings"
        className="col-span-3"
        img={photo.detailEarring}
        kicker="Most worn"
        title="Earrings"
      />
      <MegaFeature href="/shop/sets" className="col-span-3" img={photo.packagingReveal} kicker="Boxed together" title="Jewellery sets" />
    </div>
  );
}

function CollectionsMega() {
  return (
    <div className="site-container grid grid-cols-4 gap-gutter py-10">
      {collections.map((c) => (
        <MegaFeature key={c.slug} href={`/collections/${c.slug}`} img={c.image} kicker={c.kicker} title={c.name} />
      ))}
    </div>
  );
}

function MegaFeature({
  href,
  img,
  kicker,
  title,
  className,
}: {
  href: string;
  img: { src: string; alt: string };
  kicker: string;
  title: string;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("group block", className)}>
      <div className="relative aspect-[4/3] overflow-hidden bg-blush">
        <Image
          src={img.src}
          alt=""
          fill
          sizes="22vw"
          className="object-cover transition-transform duration-[1200ms] ease-[var(--ease-swrn)] group-hover:scale-[1.04]"
        />
      </div>
      <p className="label mt-4 text-muted">{kicker}</p>
      <p className="display mt-1 text-xl">
        <span className="link-underline">{title}</span>
      </p>
    </Link>
  );
}
