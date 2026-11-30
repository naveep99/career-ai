import Image from "next/image";
import { ArchReveal, LineRule, Parallax, Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { TextLink } from "@/components/ui/Button";
import { Sparkle } from "@/components/ui/Motifs";
import { photo } from "@/data/images";

const values = [
  { k: "Accessibility", v: "shapes the price.", body: "Every piece from ₹1,199 to ₹2,199, so it can be worn often — not saved for later." },
  { k: "Self-expression", v: "shapes the styling.", body: "Designed for a working Tuesday as much as a special evening. You decide which." },
  { k: "Candour", v: "shapes the way we describe each stone.", body: "Cubic zirconia, stainless steel, a gold-tone finish. Named plainly, every time." },
];

/** Why SWRN exists — founding story, copy from guidelines p.3–4. */
export function BrandIntro() {
  return (
    <section className="relative overflow-hidden bg-ivory pb-24 pt-4 lg:pb-40" aria-labelledby="why-title">
      <div className="site-container grid gap-14 lg:grid-cols-12 lg:gap-gutter">
        {/* Imagery: one dominant, one supporting (p.8) */}
        <div className="relative lg:col-span-5 lg:col-start-1">
          <ArchReveal className="relative aspect-[4/5] w-[82%] overflow-hidden">
            <Parallax className="absolute inset-0" distance={70}>
              <Image src={photo.lightArchesCurtain.src} alt={photo.lightArchesCurtain.alt} fill sizes="(min-width: 1024px) 34vw, 80vw" className="object-cover" />
            </Parallax>
          </ArchReveal>
          <Reveal className="absolute -bottom-10 right-0 w-[44%] sm:-bottom-14" delay={0.25}>
            <div className="relative aspect-[4/5] overflow-hidden border-[6px] border-ivory sm:border-[10px]">
              <Image src={photo.fabric.src} alt={photo.fabric.alt} fill sizes="(min-width: 1024px) 16vw, 40vw" className="object-cover" />
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-6 lg:col-start-7 lg:pt-16">
          <Reveal>
            <p className="label flex items-center gap-3 text-champagne-ink">
              <Sparkle className="h-2.5 w-2.5" /> Why SWRN exists
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 id="why-title" className="display mt-6 text-subhead leading-[1.25] text-espresso sm:text-[2.25rem]">
              Sometimes the earrings you love stay in the drawer because they feel too precious to lose.{" "}
              <em className="text-champagne-ink">SWRN began with the wish to change that.</em>
            </h2>
          </Reveal>
          <Reveal delay={0.12}>
            <p className="mt-8 max-w-xl text-lede text-muted">
              We wanted the pleasure of dressing in something exquisite to belong as much to a working Tuesday as to a special evening.
              Everyone carries strength and beauty, even on days they forget to see it. A piece of jewellery can be a small reminder of what
              is already there.
            </p>
          </Reveal>
          <LineRule className="mt-12 w-full text-line" />
          <RevealGroup as="div" className="mt-10 grid gap-8 sm:grid-cols-3" delay={0.1}>
            {values.map((item) => (
              <RevealItem key={item.k}>
                <p className="display text-xl leading-snug">
                  {item.k} <em className="text-muted">{item.v}</em>
                </p>
                <p className="mt-3 text-small text-muted">{item.body}</p>
              </RevealItem>
            ))}
          </RevealGroup>
          <Reveal className="mt-10" delay={0.2}>
            <TextLink href="/our-story">Read our story</TextLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
