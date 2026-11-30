import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopView } from "@/components/shop/ShopView";
import { PageIntro } from "@/components/ui/PageIntro";
import { newArrivals } from "@/data/products";

export const metadata: Metadata = {
  title: "New arrivals",
  description: "The newest SWRN pieces — fresh shapes from In Bloom, The Arch and After Hours.",
  alternates: { canonical: "/new-arrivals" },
};

export default function NewArrivalsPage() {
  return (
    <>
      <PageIntro
        crumbs={[{ label: "Home", href: "/" }, { label: "New arrivals" }]}
        kicker="Just in"
        title="New"
        italic="arrivals."
        intro="The latest pieces to join the edit. A soft fold, a single line of light, an arch with one stone held inside it."
      />
      <Suspense>
        <ShopView products={newArrivals()} categoryNav={false} editorial={false} />
      </Suspense>
    </>
  );
}
