import type { Metadata } from "next";
import Image from "next/image";
import { ArchReveal, LineRule, Parallax, Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { SplitHeadline } from "@/components/motion/SplitHeadline";
import { ArchLines, Sparkle, StemSparkle } from "@/components/ui/Motifs";
import { ButtonLink } from "@/components/ui/Button";
import { Newsletter } from "@/components/sections/Newsletter";
import { photo } from "@/data/images";

export const metadata: Metadata = {
  title: "Our story",
  description:
    "SWRN began with a simple wish: that the jewellery you love should belong to a working Tuesday as much as to a special evening.",
  alternates: { canonical: "/our-story" },
};

/** Brand story. Copy is drawn from the brand foundation pages of the guidelines (p.3–8, p.21). */
export default function OurStoryPage() {
  return (
    <>
      {/* Opening — Midnight */}
      <section className="relative -mt-[var(--header-h)] overflow-hidden bg-slate text-ivory">
        <div className="absolute inset-0">
          <Parallax className="absolute inset-0" distance={120}>
            <Image src={photo.midnightArches.src} alt="" fill preload sizes="100vw" className="object-cover opacity-45" />
          </Parallax>
          <div className="absolute inset-0 bg-gradient-to-b from-slate/70 via-slate/40 to-slate" />
        </div>
        <div className="site-container relative flex min-h-[92svh] flex-col justify-end pb-16 pt-[calc(var(--header-h)+4rem)] lg:pb-24">
          <p className="label text-champagne">Our story</p>
          <SplitHeadline as="h1" lines={["Why SWRN", "*exists.*"]} className="display mt-6 text-hero" immediate delay={0.2} />
          <Reveal className="mt-8 max-w-xl" delay={0.6}>
            <p className="text-lede text-ivory/85">
              Sometimes the earrings you love stay in the drawer because they feel too precious to lose. SWRN began with the wish to change that.
            </p>
          </Reveal>
        </div>
      </section>

      {/* The drawer */}
      <section className="bg-ivory py-24 lg:py-40">
        <div className="site-container grid gap-14 lg:grid-cols-12 lg:gap-gutter">
          <div className="lg:col-span-5">
            <ArchReveal className="relative aspect-[4/5] overflow-hidden">
              <Image src={photo.lightPortrait.src} alt={photo.lightPortrait.alt} fill sizes="(min-width: 1024px) 38vw, 92vw" className="object-cover" />
            </ArchReveal>
          </div>
          <div className="lg:col-span-6 lg:col-start-7 lg:pt-20">
            <Reveal>
              <p className="display text-subhead leading-[1.3] sm:text-[2.375rem]">
                We wanted the pleasure of dressing in something exquisite to belong as much to a{" "}
                <em className="text-champagne-ink">working Tuesday</em> as to a special evening.
              </p>
            </Reveal>
            <LineRule className="my-12 w-full text-line" />
            <Reveal className="max-w-lg space-y-5 text-lede text-muted">
              <p>
                Our founding belief is that everyone carries strength and beauty, even on days when they forget to appreciate it. A piece of jewellery
                can be a small reminder of what is already there.
              </p>
              <p>
                So we made pieces to be reached for often: cubic zirconia on stainless steel, in finishes we name plainly, priced from ₹1,199 to ₹2,199.
                Everyday luxury, within reach.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Vision, mission, purpose */}
      <section className="relative overflow-hidden bg-blush py-24 lg:py-32">
        <ArchLines className="pointer-events-none absolute -right-20 bottom-0 hidden h-[36rem] w-[30rem] text-espresso/15 lg:block" />
        <div className="site-container relative">
          <Reveal>
            <p className="label">What guides us</p>
          </Reveal>
          <RevealGroup as="div" className="mt-12 grid gap-12 md:grid-cols-3 md:gap-gutter">
            {[
              ["Vision", "A woman feels free to wear her favourite jewellery on an ordinary day."],
              ["Mission", "Bring the look and pleasure of dressed-up jewellery within reach — for work, dates, outings and gifting."],
              ["Purpose", "Give people an everyday reason to recognise their own strength and beauty."],
            ].map(([k, v]) => (
              <RevealItem key={k} className="border-t border-espresso/25 pt-6">
                <p className="label text-espresso/70">{k}</p>
                <p className="display mt-4 text-[1.625rem] leading-snug">{v}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* The name */}
      <section className="bg-slate py-24 text-ivory lg:py-36">
        <div className="site-container grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-gutter">
          <Reveal className="lg:col-span-6">
            <div className="relative mx-auto aspect-square max-w-md">
              <StemSparkle className="absolute inset-0 h-full w-full text-champagne" />
            </div>
          </Reveal>
          <Reveal className="lg:col-span-5 lg:col-start-8" delay={0.1}>
            <p className="label text-champagne">The name</p>
            <h2 className="display mt-5 text-title">
              Something precious, <em>carried within.</em>
            </h2>
            <p className="mt-6 text-lede text-mist">
              SWRN evokes the warmth of gold and the feeling of carrying something precious within you. Four spare letters give that feeling a
              contemporary signature — finished, always, with a single four-point sparkle.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Two worlds */}
      <section className="bg-ivory py-24 lg:py-36" aria-labelledby="worlds-title">
        <div className="site-container">
          <Reveal className="max-w-2xl">
            <p className="label text-champagne-ink">Two worlds, one woman</p>
            <h2 id="worlds-title" className="display mt-5 text-title">
              Light and <em>Midnight.</em>
            </h2>
            <p className="mt-5 text-lede text-muted">
              Every SWRN story moves between two lights — sheer layers, daylight and pale stone; then dark tailoring, architectural shadow and a single
              narrow highlight. The same pieces belong to both.
            </p>
          </Reveal>
          <div className="mt-14 grid gap-gutter md:grid-cols-2">
            <Reveal>
              <div className="relative aspect-[4/5] overflow-hidden">
                <Parallax className="absolute inset-0" distance={60}>
                  <Image src={photo.lightArches.src} alt={photo.lightArches.alt} fill sizes="(min-width: 768px) 46vw, 92vw" className="object-cover" />
                </Parallax>
              </div>
              <p className="label mt-5">The Light world</p>
              <p className="mt-2 max-w-sm text-small text-muted">Sheer layers, daylight and pale stone. The arch holds the frame; a loose fold leads the eye to the jewellery.</p>
            </Reveal>
            <Reveal delay={0.12} className="md:mt-24">
              <div className="relative aspect-[4/5] overflow-hidden">
                <Parallax className="absolute inset-0" distance={60}>
                  <Image src={photo.midnightPortraitTall.src} alt={photo.midnightPortraitTall.alt} fill sizes="(min-width: 768px) 46vw, 92vw" className="object-cover" />
                </Parallax>
              </div>
              <p className="label mt-5">The Midnight world</p>
              <p className="mt-2 max-w-sm text-small text-muted">Dark tailoring, architectural shadow and a narrow highlight — skin and metal given room to read in the same frame.</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Materials & candour */}
      <section id="materials" className="scroll-mt-24 bg-ivory-light py-24 lg:py-36" aria-labelledby="materials-title">
        <div className="site-container grid gap-14 lg:grid-cols-12 lg:gap-gutter">
          <Reveal className="lg:col-span-5">
            <p className="label flex items-center gap-3 text-champagne-ink">
              <Sparkle className="h-2.5 w-2.5" /> Craft and materials
            </p>
            <h2 id="materials-title" className="display mt-5 text-title">
              Candour shapes the way we describe <em>each stone.</em>
            </h2>
          </Reveal>
          <div className="lg:col-span-6 lg:col-start-7">
            <dl className="divide-y divide-line-soft border-y border-line-soft">
              {[
                ["Base", "Stainless steel."],
                ["Stones", "Cubic zirconia, named as such. We reserve the words natural or lab-grown diamond for documented diamond products — which these are not."],
                ["Finishes", "Described by colour alone: yellow gold-tone, white gold-tone or silver-tone. We name plating composition only once it has been verified."],
                ["Price", "Every piece shows its own price in rupees, from ₹1,199 to ₹2,199."],
                ["Care", "Keep away from water, avoid direct contact with perfumes, and store in the pouch provided."],
              ].map(([k, v]) => (
                <Reveal key={k} as="div" className="grid gap-2 py-6 sm:grid-cols-[9rem_1fr] sm:gap-6">
                  <dt className="label pt-1">{k}</dt>
                  <dd className="text-body text-muted">{v}</dd>
                </Reveal>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Packaging */}
      <section className="bg-ivory py-24 lg:py-36">
        <div className="site-container grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-gutter">
          <Reveal className="relative aspect-[16/10] overflow-hidden lg:col-span-7">
            <Image src={photo.packaging.src} alt={photo.packaging.alt} fill sizes="(min-width: 1024px) 56vw, 92vw" className="object-cover" />
          </Reveal>
          <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.1}>
            <p className="label text-champagne-ink">The drawer-box reveal</p>
            <h2 className="display mt-5 text-title">
              A little something <em>to keep.</em>
            </h2>
            <p className="mt-5 text-lede text-muted">
              A slate drawer box with a ribbon pull. A blush insert that presents the piece first. Beneath it, a pouch for every day, a brand card and a
              care card.
            </p>
            <ButtonLink href="/shop" className="mt-8" arrow>
              Choose your piece
            </ButtonLink>
          </Reveal>
        </div>
      </section>

      <Newsletter />
    </>
  );
}
