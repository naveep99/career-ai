export type CategorySlug = "earrings" | "necklaces" | "bracelets" | "rings" | "sets";

export type CollectionSlug = "in-bloom" | "the-arch" | "after-hours" | "everyday-glint";

/** Finish names follow the guidelines (p.22): describe colour only, never plating composition. */
export type Finish = "yellow-gold-tone" | "white-gold-tone" | "silver-tone";

export type GiftOccasion = "birthday" | "anniversary" | "for-her" | "everyday-surprise" | "gift-sets";

export type Ground = "ivory" | "blush" | "slate";

/** Art-directed SVG studio renders, used until real product photography is supplied. */
export type ArtKind =
  | "stud-cluster"
  | "huggie"
  | "floral-drop"
  | "line-drop"
  | "fold-stud"
  | "solitaire-stud"
  | "pendant-bloom"
  | "pendant-arch"
  | "pendant-sparkle"
  | "tennis-necklace"
  | "tennis-bracelet"
  | "chain-bracelet"
  | "cuff"
  | "ring-solitaire"
  | "ring-cluster"
  | "ring-fold"
  | "set-bloom"
  | "set-evening";

export type ProductImage =
  | {
      type: "render";
      art: ArtKind;
      view: "studio" | "detail";
      ground: Ground;
      alt: string;
    }
  | {
      type: "photo";
      /** Path under /public. Swap for real product photography when it is supplied. */
      src: string;
      alt: string;
      width: number;
      height: number;
    };

export type Product = {
  slug: string;
  /** Internal item code; placeholder format until the launch assortment is confirmed. */
  code: string;
  name: string;
  category: CategorySlug;
  collection: CollectionSlug;
  /** Price in rupees. Launch range per guidelines: ₹1,199–₹2,199. */
  price: number;
  finish: Finish;
  base: "Stainless steel";
  /** Use "Cubic zirconia" only where documented for the SKU. */
  stone: "Cubic zirconia" | null;
  tagline: string;
  description: string;
  styling: string;
  moment: "day" | "evening" | "day-to-evening";
  isNew: boolean;
  isBestseller: boolean;
  giftOccasions: GiftOccasion[];
  /** Lower = newer. Used for the "Newest" sort. */
  launchOrder: number;
  images: ProductImage[];
};

export type Category = {
  slug: CategorySlug;
  name: string;
  singular: string;
  blurb: string;
};

export type Collection = {
  slug: CollectionSlug;
  name: string;
  world: "light" | "midnight";
  kicker: string;
  headline: string;
  italic: string;
  description: string;
  image: { src: string; alt: string; width: number; height: number };
};
