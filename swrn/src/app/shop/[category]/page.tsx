import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShopView } from "@/components/shop/ShopView";
import { PageIntro } from "@/components/ui/PageIntro";
import { categories, getCategory } from "@/data/catalog";
import { products } from "@/data/products";

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[category]">): Promise<Metadata> {
  const { category } = await params;
  const c = getCategory(category);
  if (!c) return {};
  return {
    title: c.name,
    description: `${c.name} by SWRN. ${c.blurb} Cubic zirconia on stainless steel, from ₹1,199.`,
    alternates: { canonical: `/shop/${c.slug}` },
  };
}

export default async function CategoryPage({ params }: PageProps<"/shop/[category]">) {
  const { category } = await params;
  const c = getCategory(category);
  if (!c) notFound();
  const items = products.filter((p) => p.category === c.slug);
  return (
    <>
      <PageIntro
        crumbs={[{ label: "Home", href: "/" }, { label: "Shop", href: "/shop" }, { label: c.name }]}
        kicker={`${items.length} pieces`}
        title={c.name}
        intro={c.blurb}
      />
      <Suspense>
        <ShopView products={items} lockCategory={c.slug} editorial={false} />
      </Suspense>
    </>
  );
}
