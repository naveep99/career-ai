# SWRN — storefront

The SWRN e-commerce website: a premium contemporary Indian jewellery brand, built from the
**SWRN Internal Brand Guidelines (Edition 02, November 2026)**.

This is a standalone Next.js app that lives in `swrn/` so it does not disturb the CareerAI app at the repository root.

```bash
cd swrn
npm install
npm run dev        # http://localhost:3100
npm run build && npm start
npm run typecheck && npm run lint
```

Stack: Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS 4 · Motion · Lucide · Zustand.

## Where things live

| Concern | Location |
| --- | --- |
| Design tokens (colour, type scale, grid, motion easing) | `src/app/globals.css` (`@theme`) |
| Motion system (durations, easing, reveal primitives) | `src/lib/motion.ts`, `src/components/motion/` |
| UI primitives (Button, Logo, Drawer, Accordion, motifs) | `src/components/ui/` |
| Site chrome (announcement, header + mega menu, search, bag drawer, footer, intro) | `src/components/layout/` |
| Product components (card, gallery, studio renders, PIN checker) | `src/components/product/` |
| Shop filtering / sorting | `src/components/shop/`, `src/lib/filters.ts` |
| Page sections | `src/components/sections/` |
| Product catalogue & collections | `src/data/` |
| Copy (navigation, help pages, homepage stories) | `src/content/` |
| Cart, wishlist, recently viewed (persisted to `localStorage`) | `src/store/` |

## Brand system, as implemented

- **Palette** (p.11): Deep Slate Blue `#2F3D4B`, Warm Ivory `#F4E8DE`, Soft Champagne `#C6A477`, Blush Sand `#D8BFAE`, Espresso `#302722`. Champagne is never used for text on Ivory; text pairs were contrast-checked (`--color-muted` 4.9:1, `--color-mist` 6.0:1).
- **Type** (p.12–13): Baskerville (Baskervville, OFL) for the editorial voice with one italic phrase per headline; Poppins for interface, prices and tracked labels. Fonts are self-hosted.
- **Logo** (p.9–10): vectorised from the supplied master (`public/brand/swrn-wordmark.svg`), painted with a CSS mask so it takes the approved colourways; never below 120px wide.
- **Graphic language** (p.14): arch frame, champagne hairlines, stem & sparkle — 1px lines, one sparkle per composition.
- **Motion** (p.16): arch reveals ~900ms, line traces ~1.1s, button feedback ~200ms, one easing family, no springs. `prefers-reduced-motion` is honoured globally; the announcement rotation has a pause control.
- **Light / Midnight** (p.6–7) carry equal weight across the homepage, collections and story.
- **Voice** (p.21–22): Indian English, sentence case, "glint / curve / wear / choose". "In your own light." is used once, in the homepage hero.

## Placeholders — must be confirmed before launch

Nothing here pretends to be connected when it is not.

1. **Product catalogue** (`src/data/products.ts`) is sample data: names, item codes, prices and assortment must be confirmed. Materials use only the founder-reported vocabulary (stainless steel base, cubic zirconia, "-tone" finishes). Sizes and fastenings are shown as "confirmed before launch".
2. **Product imagery** is a set of art-directed SVG studio renders (`ProductArt.tsx`), labelled "Studio render — photography to follow" in the gallery. To replace, add `{ type: "photo", src, alt, width, height }` entries to a product's `images` — nothing else changes. Shoot list per guidelines p.15: front, reverse, closure, macro, on-body scale, one styled frame, actual packaging.
3. **Campaign photography** was extracted from the guidelines PDF (≈1,000–1,500px). Swap in full-resolution masters in `public/images/` with the same filenames. The necklace in the Midnight portrait is a styling reference and is never presented as a SWRN product. A day-in-the-life shoot (coffee, meeting, errands, dinner) would strengthen the "For every moment" section.
4. **Checkout** is not connected: `/checkout` says so plainly. Integrate a payment provider and order API there.
5. **Delivery PIN checker** (`src/lib/delivery.ts`) is a demo estimator — replace with the courier's serviceability API.
6. **Newsletter** (`src/app/api/newsletter/route.ts`) validates and logs only — connect an email provider.
7. **Customer stories** are illustrative scenarios built from the guideline personas and are labelled as such on the page. Replace with verified reviews.
8. **Policies** (shipping, returns, privacy, terms, contact details) are draft outlines marked "Draft" on-page — need operations and legal review.
9. **Social handles** and the production domain (`src/content/site.ts`) are placeholders.
10. **Packaging** copy describes the five-component system from p.18, which the guidelines call a production proposal — confirm with the supplier.
11. **Fonts:** Baskervville is an open-source Baskerville revival; confirm licensing if a commercial Baskerville cut is preferred (p.12).
