import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ViewTransition } from "react";
import { Footer } from "@/components/layout/Footer";
import { Overlays } from "@/components/layout/Overlays";
import { Header } from "@/components/navigation/Header";
import { JsonLd } from "@/components/ui/JsonLd";
import { site } from "@/config/site";
import { PointerEffects } from "@/motion/interactions/PointerEffects";
import { SmoothScroll } from "@/providers/SmoothScrollProvider";
import "./globals.css";

const display = localFont({ src: "../../public/fonts/sofia-sans-extra-condensed-latin-wght-normal.woff2", weight: "1 1000", display: "swap", variable: "--font-display" });
const text = localFont({ src: "../../public/fonts/instrument-sans-latin-wght-normal.woff2", weight: "400 700", display: "swap", variable: "--font-text" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  icons: { icon: "/images/brand/stigix-logo.svg" },
  title: { default: "STIGIX | Custom Sports Apparel and Teamwear", template: "%s | STIGIX" },
  description: "Custom sports apparel for cricket, soccer, baseball, basketball, field hockey and track. Pre-designed team kits and bespoke requests, cut and sewn or sublimated.",
  openGraph: { siteName: "STIGIX", type: "website", locale: "en_CA", images: [{ url: "/images/brand/stigix-share-card.jpg", width: 1200, height: 630, alt: "STIGIX custom sports apparel" }] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#080808" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <Header />
        <ViewTransition default="page"><main id="main">{children}</main></ViewTransition>
        <Footer />
        <Overlays />
        <SmoothScroll />
        <PointerEffects />
        <div className="curtain" aria-hidden="true" />
        <JsonLd data={{ "@context": "https://schema.org", "@type": "Organization", name: site.name, url: site.url, logo: `${site.url}/images/brand/stigix-logo.svg`, email: site.email, telephone: "+1-905-204-6114" }} />
      </body>
    </html>
  );
}
