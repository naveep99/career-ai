import Image from "next/image";
import { Reveal, RevealGroup, RevealItem, Parallax } from "@/components/motion/Reveal";
import { StemSparkle } from "@/components/ui/Motifs";
import { TextLink } from "@/components/ui/Button";
import { photo } from "@/data/images";

/**
 * Craftsmanship & materials. Claims are limited to the founder-reported launch vocabulary
 * (guidelines p.22) and the supplied care card (p.18). Do not add plating composition,
 * certifications, hypoallergenic or tarnish claims unless verified per SKU.
 */
const pillars = [
  {
    n: "01",
    title: "Drawn from the arch and the bloom",
    body: "Our shapes begin with two quiet forces — the monumental arch that holds, and the sculpted petal that opens. Clean curves, close-set clusters, nothing extra.",
  },
  {
    n: "02",
    title: "Named plainly",
    body: "A stainless steel base. Cubic zirconia stones. Finishes described by colour: yellow gold-tone, white gold-tone or silver-tone. You will find all three on every product page.",
  },
  {
    n: "03",
    title: "Shown as it is",
    body: "When we photograph a piece, we keep its stone count, colour and proportion true, and show it worn — so you can judge how it sits beside your collar or catches side light.",
  },
  {
    n: "04",
    title: "Cared for simply",
    body: "Keep it away from water. Put it on after perfume. Store it in the pouch provided. Three habits, printed on the care card in every box.",
  },
];

export function Craft() {
  return (
    <section className="relative overflow-hidden bg-slate-deep py-20 text-ivory lg:py-32" aria-labelledby="craft-title">
      <StemSparkle className="pointer-events-none absolute -right-10 top-16 hidden w-[30rem] text-champagne/50 lg:block" />
      <div className="site-container">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-gutter">
          <Reveal className="lg:col-span-5">
            <p className="label text-champagne">Craft and materials</p>
            <h2 id="craft-title" className="display mt-5 text-title">
              Considered details, <em>worn your way.</em>
            </h2>
            <p className="mt-6 max-w-md text-lede text-mist">
              Everyday luxury, within reach. What makes a piece worth wearing often is not a grand claim — it is the line, the setting, and
              knowing exactly what you chose.
            </p>
            <TextLink href="/help/jewellery-care" className="mt-8 text-ivory">
              Jewellery care
            </TextLink>
          </Reveal>
          <div className="relative hidden lg:col-span-6 lg:col-start-7 lg:block">
            <Reveal className="relative aspect-[16/11] overflow-hidden" delay={0.1}>
              <Parallax className="absolute inset-0" distance={80}>
                <Image src={photo.midnightArches.src} alt={photo.midnightArches.alt} fill sizes="46vw" className="object-cover" />
              </Parallax>
            </Reveal>
          </div>
        </div>

        <RevealGroup as="div" className="mt-16 grid gap-x-gutter gap-y-12 border-t border-ivory/15 pt-12 sm:grid-cols-2 lg:mt-24 lg:grid-cols-4">
          {pillars.map((p) => (
            <RevealItem key={p.n}>
              <p className="text-[0.75rem] tabular-nums text-champagne">{p.n}</p>
              <h3 className="display mt-4 text-[1.375rem] leading-snug">{p.title}</h3>
              <p className="mt-3 text-small leading-relaxed text-mist">{p.body}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
