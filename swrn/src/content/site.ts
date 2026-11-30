/**
 * Site-wide copy and navigation. Voice rules (guidelines p.21): Indian English, sentence case,
 * short sentences. Favour "glint", "curve", "wear", "choose". Avoid "flawless", "looks real"
 * and status comparisons. Never suggest a purchase gives her worth.
 */
export const site = {
  name: "SWRN",
  url: "https://swrn.in", // TODO: confirm production domain
  description:
    "SWRN is contemporary Indian jewellery for every day — cubic zirconia on stainless steel, from ₹1,199. Wear it to work, then take it to dinner.",
  signature: "In your own light.",
};

/**
 * Announcement bar. Only state what is true today. Shipping thresholds, offers and timelines
 * should be added here once confirmed.
 */
export const announcements = [
  "The Bloom edit is here — worn to work, then to dinner",
  "Every piece from ₹1,199 to ₹2,199",
  "Add a gift note to any piece at no charge",
];

export type NavLink = { label: string; href: string };

export const primaryNav: (NavLink & { mega?: "shop" | "collections" })[] = [
  { label: "New arrivals", href: "/new-arrivals" },
  { label: "Shop", href: "/shop", mega: "shop" },
  { label: "Collections", href: "/collections", mega: "collections" },
  { label: "Gift edit", href: "/gift-edit" },
  { label: "Our story", href: "/our-story" },
];

export const footerNav: { title: string; links: NavLink[] }[] = [
  {
    title: "Shop",
    links: [
      { label: "New arrivals", href: "/new-arrivals" },
      { label: "Earrings", href: "/shop/earrings" },
      { label: "Necklaces", href: "/shop/necklaces" },
      { label: "Bracelets", href: "/shop/bracelets" },
      { label: "Rings", href: "/shop/rings" },
      { label: "Jewellery sets", href: "/shop/sets" },
      { label: "Gift edit", href: "/gift-edit" },
    ],
  },
  {
    title: "About SWRN",
    links: [
      { label: "Our story", href: "/our-story" },
      { label: "Collections", href: "/collections" },
      { label: "Craft and materials", href: "/our-story#materials" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Contact", href: "/help/contact" },
      { label: "FAQs", href: "/help/faqs" },
      { label: "Shipping and returns", href: "/help/shipping-returns" },
      { label: "Jewellery care", href: "/help/jewellery-care" },
    ],
  },
];

export const legalNav: NavLink[] = [
  { label: "Privacy policy", href: "/help/privacy" },
  { label: "Terms and conditions", href: "/help/terms" },
];

/** TODO: replace with SWRN's confirmed handles before launch. */
export const social: NavLink[] = [
  { label: "Instagram", href: "https://www.instagram.com/" },
  { label: "Pinterest", href: "https://www.pinterest.com/" },
  { label: "YouTube", href: "https://www.youtube.com/" },
];
