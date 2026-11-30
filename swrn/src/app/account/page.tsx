import type { Metadata } from "next";
import { AccountPage } from "@/components/sections/pages/AccountPage";

export const metadata: Metadata = { title: "Account and wishlist", robots: { index: false } };

export default function Page() {
  return <AccountPage />;
}
