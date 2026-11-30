import Image from "next/image";
import { useId } from "react";
import type { Product, ProductImage } from "@/data/types";
import { ProductArt } from "./ProductArt";
import { cn } from "@/lib/format";

/**
 * Renders one product image — a supplied photograph when present, otherwise the studio render.
 * Always fills its (relatively positioned) parent.
 */
export function ProductMedia({
  product,
  image,
  sizes,
  preload,
  className,
  decorative,
}: {
  product: Product;
  image: ProductImage;
  sizes: string;
  preload?: boolean;
  className?: string;
  decorative?: boolean;
}) {
  // Unique per instance: the same product can appear twice on a page, and SVG gradient ids must not collide.
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  if (image.type === "photo") {
    return (
      <Image
        src={image.src}
        alt={decorative ? "" : image.alt}
        fill
        sizes={sizes}
        preload={preload}
        quality={85}
        className={cn("object-cover", className)}
      />
    );
  }
  return (
    <ProductArt
      art={image.art}
      finish={product.finish}
      ground={image.ground}
      view={image.view}
      uid={`a${uid}`}
      title={decorative ? undefined : image.alt}
      className={cn("absolute inset-0 h-full w-full", className)}
    />
  );
}
