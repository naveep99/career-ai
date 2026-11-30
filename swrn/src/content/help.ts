/**
 * Customer-service pages. Policy content here is a DRAFT structure in the SWRN voice.
 * Every item marked `pending` must be confirmed by SWRN operations / legal before launch.
 * Care guidance is taken from the supplied jewellery care card (guidelines p.18).
 */
export type HelpPage = {
  slug: string;
  title: string;
  intro: string;
  pending?: string;
  sections: { heading: string; body: string[] }[];
};

export const helpPages: HelpPage[] = [
  {
    slug: "contact",
    title: "Contact",
    intro: "Questions about a piece, an order or a gift? Write to us and a person — not a bot — will reply.",
    pending: "Contact email, phone and hours will be confirmed before launch.",
    sections: [
      {
        heading: "Write to us",
        body: ["Email: hello@swrn.in (to be confirmed)", "We aim to reply within one working day, Monday to Saturday."],
      },
      {
        heading: "Before you write",
        body: [
          "If your question is about an order, please include your order number.",
          "For gifting questions, tell us who it is for — we are happy to help you choose.",
        ],
      },
    ],
  },
  {
    slug: "faqs",
    title: "Frequently asked questions",
    intro: "Short answers to the questions we hear most. If yours is not here, write to us.",
    sections: [
      {
        heading: "What is SWRN jewellery made from?",
        body: [
          "Our launch pieces are made on a stainless steel base. Stones are cubic zirconia. Finishes are described by colour — yellow gold-tone, white gold-tone or silver-tone.",
          "We list the actual stone and finish on every product page. We do not describe our stones as natural or lab-grown diamonds.",
        ],
      },
      {
        heading: "Can I wear it every day?",
        body: [
          "That is why SWRN exists. Our pieces are made to be reached for often — to work, to dinner, on an ordinary Tuesday.",
          "To keep them at their best, follow the care steps on our jewellery care page.",
        ],
      },
      {
        heading: "How is it packed?",
        body: [
          "Pieces are presented in the SWRN slate drawer box with a blush insert, alongside a pouch for daily storage and travel, a brand card and a care card.",
        ],
      },
      {
        heading: "Can I add a gift note?",
        body: ["Yes. Choose gift packaging on any product page or in your bag, and add a short note. We write it on the SWRN card."],
      },
      {
        heading: "Where do you deliver?",
        body: ["We deliver across India. Enter your PIN code on any product page for an estimated delivery window."],
      },
    ],
  },
  {
    slug: "shipping-returns",
    title: "Shipping and returns",
    intro: "How your piece reaches you, and what to do if it is not quite right.",
    pending: "Delivery charges, timelines, courier partner and the returns window will be confirmed before launch.",
    sections: [
      {
        heading: "Delivery",
        body: [
          "We deliver across India. Delivery windows shown on product pages are estimates; your confirmed window is shared when you place your order.",
        ],
      },
      {
        heading: "Returns and exchanges",
        body: [
          "If a piece is not right, write to us. We will explain the returns process and the window that applies to your order.",
          "Please keep the piece unworn and in its original SWRN packaging while we help.",
        ],
      },
    ],
  },
  {
    slug: "jewellery-care",
    title: "Jewellery care",
    intro: "Three small habits, from the care card in every SWRN box.",
    sections: [
      { heading: "Keep away from water", body: ["Take your pieces off before bathing, swimming or exercise."] },
      {
        heading: "Avoid direct contact with perfumes",
        body: ["Put jewellery on last — after perfume, lotion and hairspray have settled."],
      },
      {
        heading: "Store in the pouch provided",
        body: [
          "Keep each piece in its pouch or drawer box so stones and finishes do not rub against one another.",
          "Wipe gently with a soft, dry cloth after wearing.",
        ],
      },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy policy",
    intro: "How SWRN collects, uses and protects your information.",
    pending: "This policy is a placeholder outline and must be drafted and reviewed by legal counsel before launch.",
    sections: [
      {
        heading: "What we collect",
        body: ["Information you give us when you order, subscribe or write to us, and basic analytics about how the site is used."],
      },
      {
        heading: "How we use it",
        body: ["To fulfil orders, reply to you and, if you choose, send you SWRN letters. You can unsubscribe at any time."],
      },
      {
        heading: "On this website",
        body: [
          "Your bag, wishlist and recently viewed pieces are stored in your own browser so they are there when you return. They are not sent to us until you check out.",
        ],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms and conditions",
    intro: "The terms that apply when you use this website and buy from SWRN.",
    pending: "Terms are a placeholder outline and must be drafted and reviewed by legal counsel before launch.",
    sections: [
      { heading: "Prices", body: ["All prices are shown in Indian rupees and include applicable taxes unless stated otherwise."] },
      { heading: "Product descriptions", body: ["We describe each stone and finish as accurately as we can. Colours may vary slightly between screens."] },
    ],
  },
];

export const getHelpPage = (slug: string) => helpPages.find((p) => p.slug === slug);
