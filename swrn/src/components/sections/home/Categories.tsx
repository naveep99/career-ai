import Link from "next/link";
import Image from "next/image";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TextLink } from "@/components/ui/Button";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { ProductArt } from "@/components/product/ProductArt";
import { categories } from "@/data/catalog";
import { products } from "@/data/products";
import { photo } from "@/data/images";
import type { ArtKind, CategorySlug, Finish, Ground } from "@/data/types";

type Visual =
  | { kind: "photo"; src: string; position?: string }
  | { kind: "art"; art: ArtKind; finish: Finish; ground: Ground };

const visuals: Record<CategorySlug, Visual> = {
  earrings: { kind: "photo", src: photo.detailEarring.src, position: "50% 30%" },
  necklaces: { kind: "photo", src: photo.afterHoursTailoring.src, position: "50% 25%" },
  bracelets: { kind: "art", art: "tennis-bracelet", finish: "white-gold-tone", ground: "slate" },
  rings: { kind: "art", art: "ring-cluster", finish: "yellow-gold-tone", ground: "blush" },
  sets: { kind: "photo", src: photo.packagingReveal.src, position: "50% 50%" },
};

/** Arch-topped category cards. Horizontal, snap-scrolling rail on small screens. */
export function Categories() {
  return (
    <section className="py-20 lg:py-32" aria-labelledby="categories-title">
      <div className="site-container">
        <SectionHeading
          id="categories-title"
          kicker="Shop by category"
          title="Find the piece"
          italic="you'll reach for."
          action={<TextLink href="/shop">Shop all jewellery</TextLink>}
        />
      </div>
      <RevealGroup
        as="div"
        className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-[var(--spacing-margin)] px-[var(--spacing-margin)] lg:mx-auto lg:mt-16 lg:grid lg:max-w-[var(--container-site)] lg:grid-cols-5 lg:gap-gutter lg:overflow-visible"
      >
        {categories.map((c) => {
          const v = visuals[c.slug];
          const count = products.filter((p) => p.category === c.slug).length;
          return (
            <RevealItem key={c.slug} className="w-[68vw] shrink-0 snap-start sm:w-[40vw] lg:w-auto">
              <Link href={`/shop/${c.slug}`} className="group block">
                <div className="arch relative aspect-[3/4] overflow-hidden bg-blush">
                  <div className="absolute inset-0 transition-transform duration-[1400ms] ease-[var(--ease-swrn)] group-hover:scale-[1.06]">
                    {v.kind === "photo" ? (
                      <Image
                        src={v.src}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 18vw, 68vw"
                        className="object-cover"
                        style={{ objectPosition: v.position }}
                      />
                    ) : (
                      <ProductArt art={v.art} finish={v.finish} ground={v.ground} uid={`cat-${c.slug}`} className="h-full w-full" />
                    )}
                  </div>
                  <span className="arch pointer-events-none absolute inset-2.5 border border-ivory/0 transition-[border-color] duration-700 group-hover:border-ivory/70" />
                </div>
                <div className="mt-5 flex items-baseline justify-between gap-3">
                  <h3 className="display text-2xl">
                    <span className="link-underline">{c.name}</span>
                  </h3>
                  <span className="text-[0.75rem] tabular-nums text-muted">{String(count).padStart(2, "0")}</span>
                </div>
                <p className="mt-1.5 text-small text-muted">{c.blurb}</p>
              </Link>
            </RevealItem>
          );
        })}
      </RevealGroup>
    </section>
  );
}
