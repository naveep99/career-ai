import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BagDrawer } from "@/components/layout/BagDrawer";
import { SearchPanel } from "@/components/layout/SearchPanel";
import { IntroReveal } from "@/components/layout/IntroReveal";
import { Toast } from "@/components/layout/Toast";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { StoreHydration } from "@/store/hydration";
import { site } from "@/content/site";
import "./globals.css";

// Baskerville for the editorial voice, Poppins for interface (guidelines p.12).
// Baskervville (OFL) is the open-source Baskerville revival; confirm licensing for any commercial cut.
const baskerville = localFont({
  variable: "--font-baskerville",
  display: "swap",
  src: [
    { path: "./fonts/baskervville-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/baskervville-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  fallback: ["Georgia", "serif"],
});

const poppins = localFont({
  variable: "--font-poppins",
  display: "swap",
  src: [
    { path: "./fonts/poppins-latin-300-normal.woff2", weight: "300", style: "normal" },
    { path: "./fonts/poppins-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/poppins-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  fallback: ["system-ui", "sans-serif"],
});

// Carries ₹ and other extended glyphs that the latin subset omits.
const poppinsExt = localFont({
  variable: "--font-poppins-ext",
  display: "swap",
  preload: false,
  src: [
    { path: "./fonts/poppins-latin-ext-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/poppins-latin-ext-500-normal.woff2", weight: "500", style: "normal" },
  ],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "SWRN — Contemporary Indian jewellery, in your own light",
    template: "%s · SWRN",
  },
  description: site.description,
  applicationName: "SWRN",
  openGraph: {
    type: "website",
    siteName: "SWRN",
    locale: "en_IN",
    title: "SWRN — In your own light.",
    description: site.description,
    images: [{ url: "/images/light-portrait-wide.jpg", width: 1006, height: 696, alt: "SWRN campaign portrait" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#2F3D4B",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Plays the brand reveal once per session.
const introScript = `try{var k='swrn-intro';if(sessionStorage.getItem(k)){document.documentElement.classList.add('intro-seen')}else{sessionStorage.setItem(k,'1');setTimeout(function(){document.documentElement.classList.add('intro-seen')},2500)}}catch(e){document.documentElement.classList.add('intro-seen')}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${baskerville.variable} ${poppins.variable} ${poppinsExt.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only z-[110] bg-slate px-4 py-3 text-small text-ivory focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <MotionProvider>
          <IntroReveal />
          <StoreHydration />
          <AnnouncementBar />
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <BagDrawer />
          <SearchPanel />
          <Toast />
        </MotionProvider>
      </body>
    </html>
  );
}
