export const dynamic = "force-static";

import { SITE_URL, humanize } from "@/lib/site";

import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd.server";

export async function generateMetadata({ params }) {
  const { cat: catSlug, brand: brandSlug, series: seriesSlug } = (await params) || {};
  const cat = humanize(catSlug);
  const brand = humanize(brandSlug);
  const series = humanize(seriesSlug);
  const title = `${brand} ${series} Price in Nepal | Digitech`;
  const description = `Find ${brand} ${series} ${cat} in Nepal at Digitech Enterprises. Genuine, with official warranty and cash on delivery across Nepal.`;
  const keywords = [
    `${brand} ${series} ${cat} Nepal`,
    `${brand} ${series} ${cat} Kathmandu`,
    `${brand} ${series} ${cat} Pokhara`,
    "Nepal laptops",
    "smartphones Nepal",
    "buy laptops Nepal",
    "laptop accessories Nepal",
  ];
  const url = `/${catSlug}/${brandSlug}/${seriesSlug}`;
  return {
    title,
    description,
    keywords,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", locale: "en_NP" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function SeriesLayout({ children, params }) {
  const p = (await params) || {};
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", item: SITE_URL },
          { name: humanize(p.cat), item: `${SITE_URL}/${p.cat}` },
          { name: humanize(p.brand), item: `${SITE_URL}/${p.cat}/${p.brand}` },
          { name: humanize(p.series), item: `${SITE_URL}/${p.cat}/${p.brand}/${p.series}` },
        ]}
      />
      {children}
    </>
  );
}
