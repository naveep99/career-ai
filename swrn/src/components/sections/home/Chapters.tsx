import Image from "next/image";
import Link from "next/link";
import { ArchReveal, Reveal } from "@/components/motion/Reveal";
import { Arrow } from "@/components/ui/Button";
import { Sparkle } from "@/components/ui/Motifs";
import { photo } from "@/data/images";

/**
 * Light and Midnight, given equal editorial weight (guidelines p.6–7, "Campaign balance").
 * Compositions follow the supplied campaign references: "Strength, in bloom." and "After Hours".
 */
export function Chapters() {
  return (
    <section aria-label="Collections" className="grid lg:grid-cols-2">
      {/* Light */}
      <Link href="/collections/in-bloom" className="group relative flex flex-col overflow-hidden bg-[#F6EEE8] px-[var(--spacing-margin)] py-16 lg:min-h-[52rem] lg:flex-row lg:items-center lg:gap-10 lg:px-16 lg:py-0">
        <Reveal className="relative z-10 lg:w-[46%]">
          <p className="label text-champagne-ink">The cover story</p>
          <h2 className="display mt-6 text-[3.25rem] leading-[0.98] lg:text-[4.5rem]">
            Strength,
            <br />
            <em className="text-champagne-ink">in bloom.</em>
          </h2>
          <p className="mt-6 max-w-xs text-small leading-relaxed text-muted">
            Jewellery shaped by two quiet forces — the monumental arch that holds, and the sculpted petal that opens. Made to be worn as a way of
            being.
          </p>
          <span className="group/link label mt-8 inline-flex items-center gap-3">
            <span className="link-underline">Discover In Bloom</span> <Arrow />
          </span>
        </Reveal>
        <ArchReveal className="relative mt-12 aspect-[3/4] w-full max-w-[22rem] self-center overflow-hidden lg:mt-0 lg:w-[54%] lg:max-w-none">
          <Image
            src={photo.lightPortrait.src}
            alt={photo.lightPortrait.alt}
            fill
            sizes="(min-width: 1024px) 26vw, 80vw"
            className="object-cover object-[45%_30%] transition-transform duration-[1600ms] ease-[var(--ease-swrn)] group-hover:scale-[1.04]"
          />
        </ArchReveal>
      </Link>

      {/* Midnight */}
      <Link href="/collections/after-hours" className="group relative flex flex-col overflow-hidden bg-[#1F2833] px-[var(--spacing-margin)] py-16 text-ivory lg:min-h-[52rem] lg:justify-center lg:px-16 lg:py-0">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-center">
          <Reveal>
            <p className="label text-champagne">Chapter II</p>
            <h2 className="display mt-6 text-[3.25rem] italic leading-[0.98] lg:text-[4.5rem]">
              After
              <br />
              Hours
            </h2>
            <Sparkle className="mt-6 h-2.5 w-2.5 text-champagne" />
            <p className="mt-6 max-w-xs text-small leading-relaxed text-mist">
              When the light goes indigo, the blooms come forward. Tailoring, velvet and a single point of brilliance — the evening edit.
            </p>
            <span className="label mt-8 inline-flex items-center gap-3 border border-ivory/60 px-5 py-3 transition-colors duration-300 group-hover:bg-ivory group-hover:text-slate">
              Shop the evening edit
            </span>
          </Reveal>
          <div className="grid grid-cols-2 gap-3">
            <ArchReveal className="relative col-span-1 row-span-2 aspect-[3/5] overflow-hidden">
              <Image src={photo.midnightPortraitTall.src} alt={photo.midnightPortraitTall.alt} fill sizes="(min-width: 1024px) 16vw, 45vw" className="object-cover object-[50%_20%] transition-transform duration-[1600ms] ease-[var(--ease-swrn)] group-hover:scale-[1.04]" />
            </ArchReveal>
            <Reveal className="relative aspect-[4/3] overflow-hidden" delay={0.1}>
              <Image src={photo.afterHoursEvening.src} alt={photo.afterHoursEvening.alt} fill sizes="(min-width: 1024px) 14vw, 45vw" className="object-cover" />
            </Reveal>
            <Reveal className="relative aspect-[4/3] overflow-hidden" delay={0.2}>
              <Image src={photo.afterHoursDrops.src} alt={photo.afterHoursDrops.alt} fill sizes="(min-width: 1024px) 14vw, 45vw" className="object-cover" />
            </Reveal>
          </div>
        </div>
      </Link>
    </section>
  );
}
