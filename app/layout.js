import { CartProvider } from "./context/CartContext";
import dynamic from "next/dynamic";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { SITE_URL, DELIVERY_SUMMARY, SHARE_IMAGE } from "./lib/storeConfig";
import "./globals.css";
import MobileTabBar from "./Components/Navbar/MobileTabBar";
import AnnouncementBar from "./Components/Navbar/AnnouncementBar";

// Use ClientOnlyWrapper for client-only components (handles ssr: false internally)
const ClientOnlyWrapper = dynamic(
  () => import("./Components/ClientOnlyWrapper"),
  {
    loading: () => null,
  }
);

// Navbar can be server-rendered (above fold)
const NavBarScrollEffect = dynamic(
  () => import("./Components/Navbar/NavBarScrollEffect")
);

// Footer is below fold - lazy load for mobile
const Footer = dynamic(
  () => import("./Components/Footer/Footer").then((mod) => ({ default: mod.Footer })),
  {
    loading: () => <div className="min-h-[200px]" />,
  }
);


// The shop's fonts: Jost for text, Cormorant Garamond for headings
const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: true,
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  // Lets the phone tab bar keep clear of the iPhone home bar
  viewportFit: "cover",
};

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Roselle Studio | Artificial Flowers, Bouquets & Decor in Lahore, Pakistan",
    template: "%s | Roselle Studio Lahore",
  },
  description:
    `Lahore's leading artificial flower brand. Shop bouquets, bunches, flower arrangements, decoration pieces, balloons & more. Wholesale artificial flowers in Pakistan. ${DELIVERY_SUMMARY}.`,
  keywords: [
    "artificial flowers Lahore",
    "artificial flowers Pakistan",
    "fake flowers Lahore",
    "flower bouquets Pakistan",
    "artificial flower bouquets",
    "flower decoration Lahore",
    "wholesale artificial flowers Pakistan",
    "flower bunches",
    "balloon decoration Lahore",
    "home decoration flowers",
    "Roselle Studio",
  ],
  openGraph: {
    type: "website",
    locale: "en_PK",
    url: SITE_URL,
    siteName: "Roselle Studio",
    title: "Roselle Studio | Artificial Flowers & Decor in Lahore, Pakistan",
    description:
      "Shop artificial bouquets, bunches, decoration pieces & balloons. Wholesale flowers in Lahore & Pakistan.",
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Roselle Studio | Artificial Flowers Lahore, Pakistan",
    description: "Bouquets, bunches, decor & wholesale artificial flowers in Lahore.",
  },
  alternates: { canonical: SITE_URL },
  robots: { index: true, follow: true },
  verification: {
    google: "yP5qZEXyUfyoIonluGUQswL0xn6Uq5qqsiLdgAo9WeY",
  },
};

export default function RootLayout({ children }) {
  return (
    <CartProvider>
      <html lang="en" className={`${jost.variable} ${cormorant.variable}`}>
        <head>
          {/* Resource hints - removed unused preconnect for cdn.shopify.com */}
          <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
          {/* Critical CSS inline for above-the-fold content - defer non-critical */}
          <style dangerouslySetInnerHTML={{
            __html: `
              /* Critical above-the-fold styles */
              body{margin:0;font-family:var(--font-jost),system-ui,-apple-system,sans-serif}
              .scrollbar-hide{-ms-overflow-style:none;scrollbar-width:none}
              .scrollbar-hide::-webkit-scrollbar{display:none}
            `
          }} />
        </head>
        <body className={`bg-shell text-stone-800 pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0`}>
          <AnnouncementBar />
          <NavBarScrollEffect />
          {children}
          {/* Client-only components loaded after page is interactive */}
          <ClientOnlyWrapper />
          <Footer />
          {/* Phones: the bottom tab bar (body has room for it at the bottom) */}
          <MobileTabBar />
          <SpeedInsights />
        </body>
      </html>
    </CartProvider>
  );
}
