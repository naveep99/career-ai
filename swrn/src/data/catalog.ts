import type { Category, CategorySlug, Collection, CollectionSlug, Finish, GiftOccasion } from "./types";
import { photo } from "./images";

export const categories: Category[] = [
  { slug: "earrings", name: "Earrings", singular: "Earring", blurb: "A little light beside the cheek." },
  { slug: "necklaces", name: "Necklaces", singular: "Necklace", blurb: "Something at the collar, for work and after." },
  { slug: "bracelets", name: "Bracelets", singular: "Bracelet", blurb: "A line of glint at the wrist." },
  { slug: "rings", name: "Rings", singular: "Ring", blurb: "Chosen for yourself, worn every day." },
  { slug: "sets", name: "Jewellery sets", singular: "Set", blurb: "Pieces that belong together." },
];

export const collections: Collection[] = [
  {
    slug: "in-bloom",
    name: "In Bloom",
    world: "light",
    kicker: "The cover story",
    headline: "Strength,",
    italic: "in bloom.",
    description:
      "Close-set clusters shaped like a petal opening. Made for daylight, for a desk, for an ordinary Tuesday.",
    image: photo.blossoms,
  },
  {
    slug: "the-arch",
    name: "The Arch",
    world: "light",
    kicker: "Chapter I",
    headline: "The arch",
    italic: "that holds.",
    description: "Clean curves drawn from monumental arches. Quiet enough for every day, sure enough to be noticed.",
    image: photo.lightArches,
  },
  {
    slug: "after-hours",
    name: "After Hours",
    world: "midnight",
    kicker: "Chapter II",
    headline: "After",
    italic: "hours.",
    description:
      "When the light goes indigo, the blooms come forward. Tailoring, velvet and a single point of brilliance — the evening edit.",
    image: photo.midnightArches,
  },
  {
    slug: "everyday-glint",
    name: "Everyday Glint",
    world: "light",
    kicker: "The essentials",
    headline: "A little light",
    italic: "at your collar.",
    description: "Single stones and fine lines. Wear it to work, then take it to dinner.",
    image: photo.fabric,
  },
];

export const finishLabel: Record<Finish, string> = {
  "yellow-gold-tone": "Yellow gold-tone",
  "white-gold-tone": "White gold-tone",
  "silver-tone": "Silver-tone",
};

export const giftOccasions: { slug: GiftOccasion; name: string; line: string }[] = [
  { slug: "birthday", name: "Birthday", line: "Something chosen with her in mind." },
  { slug: "anniversary", name: "Anniversary", line: "For another year of ordinary, precious days." },
  { slug: "for-her", name: "Gifts for her", line: "For a sister, a friend, a mother — or yourself." },
  { slug: "everyday-surprise", name: "Everyday surprises", line: "No occasion. Just because you saw it and thought of her." },
  { slug: "gift-sets", name: "Curated gift sets", line: "Pieces that belong together, boxed as one." },
];

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const getCollection = (slug: string) => collections.find((c) => c.slug === slug);
export const isCategory = (slug: string): slug is CategorySlug => categories.some((c) => c.slug === slug);
export const isCollection = (slug: string): slug is CollectionSlug => collections.some((c) => c.slug === slug);
