export const dynamic = "force-static";

import { SITE_URL, humanize, plural } from "@/lib/site";

export async function generateMetadata({ params }) {
  const { cat: slug } = await params;
  const cat = humanize(slug);
  const title = `${cat} Price in Nepal | Buy ${plural(cat)} Online | Digitech`;
  const description = `Explore ${cat} at Digitech Enterprises. Buy genuine ${cat} in Nepal with official warranty and cash on delivery across Nepal.`;
  const keywords = [
    `${cat} Nepal`,
    `${cat} Kathmandu`,
    `${cat} Pokhara`,
    "Nepal laptops",
    "smartphones Nepal",
    "buy laptops Nepal",
    "laptop accessories Nepal",
  ];
  const url = `/${slug}`;
  return {
    title,
    description,
    keywords,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", locale: "en_NP" },
    twitter: { card: "summary_large_image", title, description },
  };
}

import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd.server";

export default async function CategoryLayout({ children, params }) {
  const p = (await params) || {};
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", item: SITE_URL },
          { name: humanize(p.cat), item: `${SITE_URL}/${p.cat}` },
        ]}
      />
      {children}
    </>
  );
}
