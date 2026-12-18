import type { Metadata, Viewport } from "next";
import { Outfit, Plus_Jakarta_Sans, Caveat, Bebas_Neue } from "next/font/google";
import "./globals.css";
import {
  IS_LIVE,
  SITE_URL,
  SITE_NAME,
  SITE_TITLE,
  LEGAL_NAME,
  SITE_TAGLINE,
  SITE_DESCRIPTION,
  CONTACT_EMAIL,
  INSTAGRAM_URL,
  jsonLd,
} from "./site";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  display: "swap",
});

const bebasNeue = Bebas_Neue({
  variable: "--font-bebas",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | EatHit Khakhra",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  icons: {
    icon: "/images/eathit-icon.png",
    shortcut: "/images/eathit-icon.png",
    apple: "/images/eathit-icon.png",
  },
  keywords: [
    "khakhra",
    "EatHit",
    "EatHit Lite",
    "Gujarati khakhra",
    "roasted khakhra",
    "baked not fried snack",
    "masala khakhra",
    "methi khakhra",
    "jeera khakhra",
    "lasan khakhra",
    "plain khakhra",
    "Indian snacks USA",
    "Patel Brothers khakhra",
  ],
  authors: [{ name: LEGAL_NAME }],
  creator: LEGAL_NAME,
  publisher: LEGAL_NAME,
  category: "food",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  // Demo deployments (no NEXT_PUBLIC_SITE_URL) are hidden from search results.
  robots: IS_LIVE
    ? {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    }
    : { index: false, follow: false },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#C33130",
};

const organizationLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: LEGAL_NAME,
      alternateName: [SITE_NAME, "EatHit Lite"],
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/images/eathit-logo.jpg`,
      email: CONTACT_EMAIL,
      sameAs: [INSTAGRAM_URL],
      slogan: SITE_TAGLINE,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      alternateName: "EatHit Khakhra",
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en-US",
    },
  ],
};

import Header from "./components/Header";
import Footer from "./components/Footer";
import CookieConsent from "./components/CookieConsent";
import SiteChrome from "./components/SiteChrome";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${outfit.variable} ${plusJakartaSans.variable} ${caveat.variable} ${bebasNeue.variable} h-full`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/images/bavet/Krisha-Regular.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body className="relative min-h-full bg-[#EFE6DC] text-[#2B1810] antialiased selection:bg-[#DC2626] selection:text-white">
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(organizationLd)} />
        <SiteChrome><Header /></SiteChrome>
        {children}
        <SiteChrome>
          <Footer />
          <CookieConsent />
        </SiteChrome>
      </body>
    </html>
  );
}
