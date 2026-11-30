import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArchReveal, Reveal } from "@/components/motion/Reveal";
import { Breadcrumbs } from "@/components/ui/PageIntro";
import { ButtonLink, TextLink } from "@/components/ui/Button";
import { ProductCard } from "@/components/product/ProductCard";
import { GiftCardPreview } from "@/components/sections/gift/GiftCardPreview";
import { giftOccasions } from "@/data/catalog";
import { products } from "@/data/products";
import { photo } from "@/data/images";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "The gift edit",
  description: "Considered jewellery gifts for birthdays, anniversaries and everyday surprises. Presented in the SWRN drawer box, with your note on our card.",
  alternates: { canonical: "/gift-edit" },
};

const budgets = [
  { label: `Under ${formatPrice(1500)}`, href: "/shop?max=1499", note: "Studs, rings and a first necklace." },
  { label: `${formatPrice(1500)} – ${formatPrice(1899)}`, href: "/shop?min=1500&max=1899", note: "Pendants, cuffs and drops." },
  { label: `${formatPrice(1900)} and above`, href: "/shop?min=1900", note: "Tennis pieces and boxed sets." },
];

export default function GiftEditPage() {
  return (
    <>
      <section className="bg-blush">
        <div className="site-container grid gap-10 pb-16 pt-8 lg:grid-cols-12 lg:items-center lg:gap-gutter lg:pb-24 lg:pt-12">
          <div className="lg:col-span-6">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Gift edit" }]} />
            <Reveal className="mt-12 lg:mt-20">
              <p className="label">The gift edit</p>
              <h1 className="display mt-5 text-hero">
                A considered <em>gift.</em>
              </h1>
              <p className="mt-6 max-w-md text-lede text-espresso/80">
                Something personal, within a budget, and easy to judge before you order — what is in the box, how it is presented, and how it reaches her.
              </p>
            </Reveal>
            <nav aria-label="Occasions" className="mt-10 flex flex-wrap gap-2">
              {giftOccasions.map((o) => (
                <a key={o.slug} href={`#${o.slug}`} className="border border-espresso/30 px-4 py-2 text-small transition-colors hover:bg-espresso hover:text-ivory">
                  {o.name}
                </a>
              ))}
            </nav>
          </div>
          <ArchReveal className="relative aspect-[4/5] overflow-hidden lg:col-span-5 lg:col-start-8" immediate>
            <Image src={photo.packaging.src} alt={photo.packaging.alt} fill preload sizes="(min-width: 1024px) 38vw, 92vw" className="object-cover object-[28%_50%]" />
          </ArchReveal>
        </div>
      </section>

      {/* By budget */}
      <section className="border-b border-line-soft bg-ivory" aria-label="Gifts by budget">
        <div className="site-container grid divide-y divide-line-soft md:grid-cols-3 md:divide-x md:divide-y-0">
          {budgets.map((b) => (
            <Link key={b.href} href={b.href} className="group/link block px-0 py-8 md:px-8 md:first:pl-0">
              <p className="label text-muted">Gifts</p>
              <p className="display mt-2 text-2xl">
                <span className="link-underline">{b.label}</span>
              </p>
              <p className="mt-1 text-small text-muted">{b.note}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Occasions */}
      {giftOccasions.map((o, i) => {
        const items = products.filter((p) => p.giftOccasions.includes(o.slug)).sort((a, b) => Number(b.isBestseller) - Number(a.isBestseller)).slice(0, 4);
        return (
          <section key={o.slug} id={o.slug} className={i % 2 ? "bg-ivory-light" : "bg-ivory"} aria-labelledby={`${o.slug}-title`}>
            <div className="site-container py-16 lg:py-24">
              <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="label text-champagne-ink">{String(i + 1).padStart(2, "0")}</p>
                  <h2 id={`${o.slug}-title`} className="display mt-3 text-title">
                    {o.name}
                  </h2>
                  <p className="mt-3 max-w-md text-lede text-muted">{o.line}</p>
                </div>
                <TextLink href={`/shop?occasion=${o.slug}`}>See all {products.filter((p) => p.giftOccasions.includes(o.slug)).length}</TextLink>
              </Reveal>
              <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-gutter">
                {items.map((p) => (
                  <li key={p.slug}>
                    <ProductCard product={p} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      })}

      <section className="bg-blush-light py-20 lg:py-32">
        <div className="site-container">
          <GiftCardPreview />
        </div>
      </section>

      <section className="bg-slate py-20 text-ivory lg:py-28">
        <div className="site-container grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-gutter">
          <Reveal className="lg:col-span-5">
            <p className="label text-champagne">Unsure what to choose?</p>
            <h2 className="display mt-4 text-title">
              Tell us about <em>her.</em>
            </h2>
            <p className="mt-5 max-w-md text-lede text-mist">Write to us with a budget and a little about who it is for. A person will reply with a few considered ideas.</p>
          </Reveal>
          <div className="flex flex-wrap gap-4 lg:col-span-5 lg:col-start-8 lg:justify-end">
            <ButtonLink href="/help/contact" variant="light" arrow>
              Ask for a suggestion
            </ButtonLink>
            <ButtonLink href="/shop/sets" variant="outline-light">
              Shop gift sets
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
