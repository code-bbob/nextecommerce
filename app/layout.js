import "./globals.css";
import "./rocket-loader.css";
import { Providers } from "./providers";
import CartInitializer from "@/utils/cartInitializer";
import ProgressBar from "@/components/ProgressBar";
import VisitCounter from "@/components/VisitCounter";
import Analytics from "@/components/Analytics";
import { Sora, Outfit } from "next/font/google";
import { Suspense } from "react";
import { preconnect } from "react-dom";
import { SOCIALS } from "@/components/home/contact";
import { ADDRESS, EMAIL, PHONE_INTL, SITE_NAME, SITE_URL } from "@/lib/site";

// Body font for the pages not yet on the redesign
const sora = Sora({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
  variable: "--font-sora",
});

// Heading font (globals.css applies it to h1–h6)
const outfit = Outfit({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
  variable: "--font-outfit",
});

const DESCRIPTION =
  "Genuine laptops, smartphones and accessories with official warranty. Cash on delivery across Nepal, 1–2 day delivery in the Kathmandu valley.";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  // Pages write their full title; a template here would add the brand twice
  title: { default: `${SITE_NAME} | Trusted Tech Store in Nepal` },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "laptops Nepal",
    "smartphones Nepal",
    "buy laptop Kathmandu",
    "laptop price in Nepal",
    "mobile price in Nepal",
    "tech store Nepal",
    "Digitech Nepal",
  ],
  // Each page sets its own canonical; a site-wide one would point every page at the homepage
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} | Trusted Tech Store in Nepal`,
    description: DESCRIPTION,
    url: "/",
    images: [{ url: "/images/digi.jpg", width: 632, height: 290, alt: SITE_NAME }],
    locale: "en_NP",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | Trusted Tech Store in Nepal`,
    description: DESCRIPTION,
    images: ["/images/digi.jpg"],
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport = {
  themeColor: "#000000",
};

// Who we are, for search engines: the store (with its address and contacts) and the site's search box
const siteLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ElectronicsStore",
      "@id": `${SITE_URL}/#store`,
      name: SITE_NAME,
      alternateName: "Digitech",
      url: SITE_URL,
      logo: `${SITE_URL}/images/digi.jpg`,
      image: `${SITE_URL}/images/digi.jpg`,
      telephone: PHONE_INTL,
      email: EMAIL,
      address: {
        "@type": "PostalAddress",
        streetAddress: `${ADDRESS.street} (${ADDRESS.landmark})`,
        addressLocality: ADDRESS.city,
        addressRegion: ADDRESS.region,
        addressCountry: ADDRESS.country,
      },
      hasMap: ADDRESS.mapUrl,
      contactPoint: {
        "@type": "ContactPoint",
        telephone: PHONE_INTL,
        email: EMAIL,
        contactType: "customer service",
        areaServed: "NP",
        availableLanguage: ["en", "ne"],
      },
      currenciesAccepted: "NPR",
      paymentAccepted: "Cash",
      areaServed: { "@type": "Country", name: "Nepal" },
      sameAs: SOCIALS.map((s) => s.href),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      publisher: { "@id": `${SITE_URL}/#store` },
      inLanguage: "en-NP",
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function RootLayout({ children }) {
  // Open connections early to where the images and data come from
  preconnect("https://cdn.dgtech.com.np", { crossOrigin: "anonymous" });
  if (process.env.NEXT_PUBLIC_BACKEND_URL) preconnect(process.env.NEXT_PUBLIC_BACKEND_URL, { crossOrigin: "anonymous" });

  return (
    <html lang="en" className={`${sora.variable} ${outfit.variable}`}>
      <body className="bg-background min-h-screen antialiased font-sora">
        <Suspense fallback={null}>
          <ProgressBar />
        </Suspense>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteLd).replace(/</g, "\\u003c") }} />
        <Providers>
          <CartInitializer />
          <VisitCounter />
          <Analytics />
          {children}
        </Providers>
      </body>
    </html>
  );
}
