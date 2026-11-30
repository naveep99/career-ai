import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/product/ProductDetail";
import { getProduct, products } from "@/data/products";
import { finishLabel } from "@/data/catalog";
import { site } from "@/content/site";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  const photo = p.images.find((i) => i.type === "photo");
  return {
    title: p.name,
    description: `${p.tagline} ${finishLabel[p.finish]}${p.stone ? `, ${p.stone.toLowerCase()}` : ""} on stainless steel. ₹${p.price.toLocaleString("en-IN")}.`,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: photo && photo.type === "photo" ? { images: [{ url: photo.src, alt: photo.alt }] } : undefined,
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();

  // Structured data. Availability is omitted until inventory is connected.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.code,
    description: p.description,
    brand: { "@type": "Brand", name: "SWRN" },
    material: [p.base, p.stone].filter(Boolean).join(", "),
    color: finishLabel[p.finish],
    url: `${site.url}/products/${p.slug}`,
    offers: { "@type": "Offer", priceCurrency: "INR", price: p.price, url: `${site.url}/products/${p.slug}` },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ProductDetail key={p.slug} product={p} />
    </>
  );
}
