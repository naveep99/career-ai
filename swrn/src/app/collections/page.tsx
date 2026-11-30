import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArchReveal, Reveal } from "@/components/motion/Reveal";
import { Breadcrumbs } from "@/components/ui/PageIntro";
import { Arrow } from "@/components/ui/Button";
import { collections } from "@/data/catalog";
import { products } from "@/data/products";
import { cn } from "@/lib/format";

export const metadata: Metadata = {
  title: "Collections",
  description: "In Bloom, The Arch, After Hours and Everyday Glint — four chapters of SWRN jewellery.",
  alternates: { canonical: "/collections" },
};

export default function CollectionsPage() {
  return (
    <>
      <section className="site-container pb-6 pt-8 lg:pt-12">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Collections" }]} />
        <Reveal className="mt-10 lg:mt-14">
          <p className="label text-champagne-ink">Four chapters</p>
          <h1 className="display mt-4 text-hero">
            The <em>collections.</em>
          </h1>
        </Reveal>
      </section>
      <div className="mt-10 lg:mt-16">
        {collections.map((c, i) => {
          const dark = c.world === "midnight";
          const flip = i % 2 === 1;
          const count = products.filter((p) => p.collection === c.slug).length;
          return (
            <Link
              key={c.slug}
              href={`/collections/${c.slug}`}
              className={cn("group block", dark ? "bg-slate text-ivory" : i % 2 ? "bg-ivory-light" : "bg-ivory")}
            >
              <div className="site-container grid items-center gap-10 py-16 lg:grid-cols-12 lg:gap-gutter lg:py-24">
                <ArchReveal className={cn("relative aspect-[4/5] overflow-hidden lg:col-span-5", flip ? "lg:order-2 lg:col-start-8" : "lg:col-start-1")}>
                  <Image
                    src={c.image.src}
                    alt={c.image.alt}
                    fill
                    sizes="(min-width: 1024px) 38vw, 92vw"
                    className="object-cover transition-transform duration-[1600ms] ease-[var(--ease-swrn)] group-hover:scale-[1.04]"
                  />
                </ArchReveal>
                <Reveal className={cn("lg:col-span-5", flip ? "lg:order-1 lg:col-start-2" : "lg:col-start-7")}>
                  <p className={cn("label", dark ? "text-champagne" : "text-champagne-ink")}>
                    {String(i + 1).padStart(2, "0")} · {c.kicker}
                  </p>
                  <h2 className="display mt-5 text-title">
                    {c.headline} <em>{c.italic}</em>
                  </h2>
                  <p className={cn("mt-5 max-w-md text-lede", dark ? "text-mist" : "text-muted")}>{c.description}</p>
                  <span className="group/link label mt-8 inline-flex items-center gap-3">
                    <span className="link-underline">
                      Discover {c.name} · {count} pieces
                    </span>
                    <Arrow />
                  </span>
                </Reveal>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
