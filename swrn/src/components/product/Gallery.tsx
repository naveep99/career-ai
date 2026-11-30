"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Product } from "@/data/types";
import { ProductMedia } from "./ProductMedia";
import { cn } from "@/lib/format";
import { useHydrated } from "@/lib/useHydrated";
import { ease } from "@/lib/motion";

/**
 * Product gallery. Desktop: thumbnails + main frame with cursor-following zoom; click for lightbox.
 * Mobile: swipeable snap carousel with position indicator.
 */
export function Gallery({ product }: { product: Product }) {
  const images = product.images;
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const rail = useRef<HTMLDivElement>(null);

  const go = useCallback((n: number) => setIndex((n + images.length) % images.length), [images.length]);

  const onRailScroll = () => {
    const el = rail.current;
    if (!el) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  return (
    <div className="lg:grid lg:grid-cols-[4.5rem_1fr] lg:gap-5">
      {/* Thumbnails (desktop) */}
      <ul className="hidden flex-col gap-3 lg:flex" aria-label="Product images">
        {images.map((img, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1}: ${img.alt}`}
              aria-current={i === index}
              className={cn(
                "relative block aspect-[4/5] w-full overflow-hidden transition-opacity duration-300",
                i === index ? "opacity-100 outline outline-1 outline-offset-2 outline-espresso" : "opacity-60 hover:opacity-100",
              )}
            >
              <ProductMedia product={product} image={img} sizes="72px" decorative />
            </button>
          </li>
        ))}
      </ul>

      {/* Main frame (desktop) */}
      <div className="relative hidden lg:block">
        <button
          type="button"
          className="relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden bg-ivory-light"
          onClick={() => setLightbox(true)}
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
          }}
          onMouseLeave={() => setZoom(null)}
          aria-label="Open full-screen gallery"
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={index}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease }}
            >
              <div
                className="absolute inset-0 transition-transform duration-500 ease-[var(--ease-swrn)]"
                style={{
                  transform: zoom ? "scale(1.9)" : "scale(1)",
                  transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : "50% 50%",
                }}
              >
                <ProductMedia product={product} image={images[index]} sizes="(min-width: 1024px) 50vw, 100vw" preload={index === 0} />
              </div>
            </motion.div>
          </AnimatePresence>
          <span className="pointer-events-none absolute bottom-4 right-4 flex h-9 w-9 items-center justify-center bg-ivory/85 text-espresso">
            <ZoomIn size={16} strokeWidth={1.25} />
          </span>
        </button>
        <p className="mt-3 text-[0.75rem] text-muted">
          {index + 1} / {images.length} · {images[index].type === "render" ? "Studio render — photography to follow" : images[index].alt}
        </p>
      </div>

      {/* Mobile carousel */}
      <div className="relative -mx-[var(--spacing-margin)] lg:hidden">
        <div
          ref={rail}
          onScroll={onRailScroll}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
          aria-roledescription="carousel"
          aria-label="Product images"
        >
          {images.map((img, i) => (
            <button
              type="button"
              key={i}
              className="relative aspect-[4/5] w-full shrink-0 snap-center"
              onClick={() => {
                setIndex(i);
                setLightbox(true);
              }}
              aria-label={`Image ${i + 1} of ${images.length}, open full screen`}
            >
              <ProductMedia product={product} image={img} sizes="100vw" preload={i === 0} />
            </button>
          ))}
        </div>
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5" aria-hidden>
          {images.map((_, i) => (
            <span key={i} className={cn("h-px transition-all duration-500", i === index ? "w-8 bg-espresso" : "w-4 bg-espresso/30")} />
          ))}
        </div>
      </div>

      <Lightbox open={lightbox} onClose={() => setLightbox(false)} product={product} index={index} go={go} />
    </div>
  );
}

function Lightbox({
  open,
  onClose,
  product,
  index,
  go,
}: {
  open: boolean;
  onClose: () => void;
  product: Product;
  index: number;
  go: (n: number) => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const hydrated = useHydrated();
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      prev?.focus();
    };
  }, [open, onClose, go, index]);

  if (!hydrated) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[95] flex flex-col bg-ivory"
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} gallery`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease }}
        >
          <div className="flex h-16 shrink-0 items-center justify-between px-5 lg:px-10">
            <p className="text-small text-muted">
              {product.name} · {index + 1} / {product.images.length}
            </p>
            <button ref={closeRef} type="button" onClick={onClose} className="-mr-2 p-2" aria-label="Close gallery">
              <X size={24} strokeWidth={1.25} />
            </button>
          </div>
          <div className="relative flex-1">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div
                key={index}
                className="absolute inset-0 mx-auto max-w-[min(100%,calc((100svh-8rem)*0.8))]"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.55, ease }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60) go(index + 1);
                  if (info.offset.x > 60) go(index - 1);
                }}
              >
                <div className="relative h-full w-full">
                  <ProductMedia product={product} image={product.images[index]} sizes="100vw" className="object-contain" />
                </div>
              </motion.div>
            </AnimatePresence>
            <button type="button" onClick={() => go(index - 1)} className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center bg-ivory/80 lg:left-10" aria-label="Previous image">
              <ChevronLeft size={22} strokeWidth={1.25} />
            </button>
            <button type="button" onClick={() => go(index + 1)} className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center bg-ivory/80 lg:right-10" aria-label="Next image">
              <ChevronRight size={22} strokeWidth={1.25} />
            </button>
          </div>
          <div className="h-16 shrink-0" />
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
