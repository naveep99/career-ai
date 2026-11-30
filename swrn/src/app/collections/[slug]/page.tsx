import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArchReveal, Reveal } from "@/components/motion/Reveal";
import { Breadcrumbs } from "@/components/ui/PageIntro";
import { Sparkle } from "@/components/ui/Motifs";
import { ShopView } from "@/components/shop/ShopView";
import { collections, getCollection } from "@/data/catalog";
import { products } from "@/data/products";
import { cn } from "@/lib/format";

export function generateStaticParams() {
  return collections.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = getCollection(slug);
  if (!c) return {};
  return {
    title: `${c.name} collection`,
    description: c.description,
    alternates: { canonical: `/collections/${c.slug}` },
    openGraph: { images: [{ url: c.image.src, width: c.image.width, height: c.image.height, alt: c.image.alt }] },
  };
}

export default async function CollectionPage({ params }: PageProps<"/collections/[slug]">) {
  const { slug } = await params;
  const c = getCollection(slug);
  if (!c) notFound();
  const dark = c.world === "midnight";
  const items = products.filter((p) => p.collection === c.slug);

  return (
    <>
      <section className={cn(dark ? "bg-slate text-ivory" : "bg-ivory-light")}>
        <div className="site-container grid gap-10 pb-16 pt-8 lg:grid-cols-12 lg:items-center lg:gap-gutter lg:pb-20 lg:pt-12">
          <div className="lg:col-span-6">
            <Breadcrumbs tone={dark ? "light" : "dark"} items={[{ label: "Home", href: "/" }, { label: "Collections", href: "/collections" }, { label: c.name }]} />
            <Reveal className="mt-12 lg:mt-20">
              <p className={cn("label", dark ? "text-champagne" : "text-champagne-ink")}>{c.kicker}</p>
              <h1 className={cn("display mt-5 text-hero", dark && "italic")}>
                {c.headline}
                <br />
                <em className={dark ? "" : "text-champagne-ink"}>{c.italic}</em>
              </h1>
              <Sparkle className={cn("mt-8 h-3 w-3", dark ? "text-champagne" : "text-champagne-ink")} />
              <p className={cn("mt-6 max-w-md text-lede", dark ? "text-mist" : "text-muted")}>{c.description}</p>
            </Reveal>
          </div>
          <ArchReveal className="relative aspect-[4/5] w-full max-w-[30rem] justify-self-end overflow-hidden lg:col-span-5 lg:col-start-8" immediate>
            <Image src={c.image.src} alt={c.image.alt} fill preload sizes="(min-width: 1024px) 34vw, 92vw" className="object-cover" />
          </ArchReveal>
        </div>
      </section>
      <div className="pt-8">
        <Suspense>
          <ShopView products={items} lockCollection={c.slug} editorial={false} />
        </Suspense>
      </div>
    </>
  );
}
