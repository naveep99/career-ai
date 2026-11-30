import type { Metadata } from "next";
import { CheckoutPage } from "@/components/sections/pages/CheckoutPage";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function Page() {
  return <CheckoutPage />;
}
