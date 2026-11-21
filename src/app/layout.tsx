import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import { StoreHydration } from "@/store/hydration";
import { NavigationTracker } from "@/lib/navigation";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], weight: ["400", "500", "600"] });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], weight: ["600", "700", "800"] });

export const metadata: Metadata = {
  title: "CareerAI — your career coach",
  description: "A personal AI career companion for early-career professionals.",
};

export const viewport: Viewport = {
  themeColor: "#F7F5F0",
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable} antialiased`}>
      <body>
        <StoreHydration />
        <Suspense fallback={null}>
          <NavigationTracker />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
