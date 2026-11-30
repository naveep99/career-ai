import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopView } from "@/components/shop/ShopView";
import { PageIntro } from "@/components/ui/PageIntro";
import { products } from "@/data/products";

export const metadata: Metadata = {
  title: "Shop all jewellery",
  description: "Earrings, necklaces, bracelets, rings and sets in cubic zirconia on stainless steel. Every piece from ₹1,199 to ₹2,199.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage() {
  return (
    <>
      <PageIntro
        crumbs={[{ label: "Home", href: "/" }, { label: "Shop" }]}
        kicker="The full edit"
        title="All"
        italic="jewellery."
        intro="Pieces for a working Tuesday and a special evening alike. Every one named plainly, priced from ₹1,199 to ₹2,199."
      />
      <Suspense>
        <ShopView products={products} />
      </Suspense>
    </>
  );
}
