const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** ₹1,299 — prices are always shown in rupees (guidelines p.22). */
export const formatPrice = (rupees: number) => inr.format(rupees);

export const cn = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");
