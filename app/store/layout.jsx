import { SITE_URL } from "@/lib/site";
export const dynamic = "force-static";

export const metadata = {
  title: "Shop All Products | Digitech Enterprises Nepal",
  description:
    "Browse our complete collection of laptops, smartphones, and accessories in Nepal. Authorised brands, official warranty, cash on delivery across Nepal.",
  keywords: [
    "shop laptops Nepal",
    "buy smartphones Nepal",
    "tech store Nepal",
    "online shopping Nepal",
    "Nepal laptops",
    "smartphones Nepal",
    "buy laptops Nepal",
    "laptop accessories Nepal",
  ],
  alternates: {
    canonical: "/store",
  },
  openGraph: {
    title: "Buy Laptops & Smartphones in Nepal | Store",
    description:
      "Browse laptops, smartphones, and accessories in Nepal. Authorised brands, official warranty, cash on delivery across Nepal.",
    url: "/store",
    type: "website",
    locale: "en_NP",
  },
  twitter: {
    card: "summary_large_image",
    title: "Buy Laptops & Smartphones in Nepal | Store",
    description:
      "Browse laptops, smartphones, and accessories in Nepal. Cash on delivery across Nepal.",
  },
};

export default function StoreLayout({ children }) {
  const site = SITE_URL;
  const json = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site },
      { "@type": "ListItem", position: 2, name: "Store", item: `${site}/store` },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }} />
      {children}
    </>
  );
}
