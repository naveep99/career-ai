import { photo } from "@/data/images";

/**
 * "One woman, multiple moments": guidelines p.4 & p.21 ("Show a particular moment: a desk,
 * a dinner reservation, an ordinary Tuesday"). Imagery is supplied campaign photography; a dedicated
 * day-in-the-life shoot (coffee, meeting, errands, dinner) should replace these frames.
 */
export const moments = [
  {
    time: "08:10",
    name: "Morning coffee",
    title: "Put on before the kettle boils.",
    body: "Studs you reach for without thinking. Small, bright and sure — the first decision of the day, and the easiest.",
    image: photo.blossoms,
    product: "solitaire-studs",
  },
  {
    time: "11:30",
    name: "The meeting",
    title: "A little light at your collar.",
    body: "A bloom at the open neck of a shirt, or over a blazer lapel. Present, never loud — it turns to listen when you do.",
    image: photo.afterHoursTailoring,
    product: "bloom-pendant-necklace",
  },
  {
    time: "16:45",
    name: "Everything in between",
    title: "A soft fold, all afternoon.",
    body: "Errands, a school gate, a late lunch. A sculpted earring that holds the light along each edge, and never asks to be taken off.",
    image: photo.lightPortraitWide,
    product: "fold-sculpted-earrings",
  },
  {
    time: "20:45",
    name: "After hours",
    title: "When the light goes indigo.",
    body: "Hair up, collar open, one point of brilliance. The same woman, the same day — the bloom simply comes forward.",
    image: photo.midnightPortrait,
    product: "petal-drop-earrings",
  },
] as const;

/**
 * Customer stories. PLACEHOLDER: SWRN has not launched, so these are illustrative scenarios
 * written from the working personas in the guidelines (p.5), clearly labelled on the page.
 * Replace with verified customer reviews (with permission) after launch.
 */
export const stories = [
  {
    quote: "I wear them to the office on Monday and forget they're there until someone asks where they're from.",
    persona: "The daily wearer",
    context: "Choosing earrings before work",
    product: "bloom-cluster-studs",
  },
  {
    quote: "Hair up, black dress, the drops catching the light across the table. That was the whole look.",
    persona: "The evening self-buyer",
    context: "Getting ready for dinner",
    product: "petal-drop-earrings",
  },
  {
    quote: "I could see exactly what was in the box before I ordered. She opened the drawer and read the card twice.",
    persona: "The thoughtful giver",
    context: "Choosing a birthday gift",
    product: "bloom-gift-set",
  },
] as const;
