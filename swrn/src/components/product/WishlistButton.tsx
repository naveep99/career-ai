"use client";

import { Heart } from "lucide-react";
import { motion } from "motion/react";
import { useWishlist } from "@/store/wishlist";
import { useUI } from "@/store/ui";
import { cn } from "@/lib/format";

export function WishlistButton({ slug, name, className, tone = "dark" }: { slug: string; name: string; className?: string; tone?: "dark" | "light" }) {
  const on = useWishlist((s) => s.slugs.includes(slug));
  const toggle = useWishlist((s) => s.toggle);
  const notify = useUI((s) => s.notify);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const added = toggle(slug);
        notify(added ? `${name} saved to your wishlist` : `${name} removed from your wishlist`);
      }}
      className={cn("flex h-10 w-10 items-center justify-center", tone === "light" ? "text-ivory" : "text-espresso", className)}
    >
      <motion.span key={on ? "on" : "off"} initial={{ scale: on ? 0.6 : 1 }} animate={{ scale: 1 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
        <Heart size={18} strokeWidth={1.25} className={cn("transition-colors duration-300", on && "fill-current")} />
      </motion.span>
    </button>
  );
}
