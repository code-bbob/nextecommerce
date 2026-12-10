import { SITE_URL } from "@/lib/site";
import { plainText } from "@/lib/seo";
// app/product/[id]/page.jsx
import BlackNavBar from "@/components/blackNavbar";
import Footer from "@/components/Footer.server";
import ProductDetails from "@/components/ProductDetails.server";
import { notFound } from "next/navigation";
// Removed next/script usage; JSON-LD is injected server-side
import { getCDNImageUrl } from "@/utils/imageUtils";
import ProductJsonLd from "@/components/ProductJsonLd.server";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd.server";
import RelatedProducts from "@/components/RelatedProducts.server";
import Recommendations from "@/components/Recommendations";
import RecentlyViewed from "@/components/RecentlyViewed";
import RecentlyViewedTracker from "@/components/RecentlyViewedTracker";
import { Suspense } from "react";
import { cache } from "react";
import { fontVars } from "@/components/home/fonts";
import { cx, wrap } from "@/components/home/tw";

// ISR: Revalidate every 1 hour for fast caching
export const revalidate = 10;

const backendBase = process.env.NEXT_PUBLIC_BACKEND_URL;

const getProduct = cache(async (id) => {
  if (!backendBase) return null;
  const backendUrl = `${backendBase}shop/api/${id}/`;
  const res = await fetch(backendUrl, { next: { revalidate: 30 } });
  if (!res.ok) return null;
  return res.json();
});

// Generate dynamic metadata based on the product data
export async function generateMetadata({ params }) {
  const { id } = await params;
  
  try {
    const product = await getProduct(id);
    if (!product) {
      return {
        title: "Product not found | Digitech",
        description: "The product you are looking for does not exist.",
      };
    }
    
    const site = SITE_URL;
    const title = `${product.name} Price in Nepal | Digitech`;
    const price = Number(String(product.price ?? "").replace(/[^0-9.]/g, ""));
    const description =
      plainText(product.meta_description || product.description, 158) ||
      `Buy ${product.name} in Nepal${price ? ` at Rs ${price.toLocaleString("en-IN")}` : ""} with official warranty. Cash on delivery across Nepal.`;
    const keywords = [
      ...(Array.isArray(product.meta_keywords) ? product.meta_keywords : []),
      `${product.name} price in Nepal`,
      `${product.brand?.name || ""} ${product.name} Kathmandu`,
      "Nepal laptops",
      "smartphones Nepal",
      "buy laptops Nepal",
      "laptop accessories Nepal",
    ];
    return {
      title,
      description,
      keywords,
      alternates: { canonical: `/product/${id}` },
      openGraph: {
        title,
        description,
        url: `${site}/product/${id}`,
        images: product.images && product.images.length > 0 ? [
          {
            url: getCDNImageUrl(product.images[0]?.image),
            width: 800,
            height: 600,
            alt: product.name,
          },  
        ] : [],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: product.images && product.images.length > 0 ? [getCDNImageUrl(product.images[0]?.image)] : [],
      },
    };
  } catch (error) {
    console.error("Error generating metadata:", error);
    return {
      title: "Product | Digitech",
      description: "Product details page",
    };
  }
}

// Add this function to generate static paths
export async function generateStaticParams() {
  if (process.env.GENERATE_PRODUCT_STATIC_PARAMS !== "true") {
    return [];
  }

  try {
    if (!backendBase) return [];

    const ids = [];
    const pageSize = 100; // backend max_page_size
    let page = 1;
    let totalPages = 1;

    while (page <= totalPages) {
      const res = await fetch(`${backendBase}shop/api/?page=${page}&page_size=${pageSize}`, {
        next: { revalidate: 30 },
        headers: { Accept: "application/json" },
      });
      if (!res.ok) break;
      const data = await res.json();
      const results = Array.isArray(data?.results) ? data.results : [];

      totalPages = Number(data?.total_pages || 1);
      for (const product of results) {
        const pid = product?.product_id?.toString();
        if (pid) ids.push({ id: pid });
      }
      page += 1;

      // Hard safety limit (avoid runaway builds)
      if (ids.length > 5000) break;
    }

    return ids;
  } catch (error) {
    console.error('Error generating static params:', error);
    return [];
  }
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  let product = null;
  
  // Fetch product data from backend with caching
  try {
    product = await getProduct(id);
    if (!product) notFound();
  } catch (error) {
    console.error(error);
    notFound();
  }
  
  const site = SITE_URL;
  return (
    <div className={cx(fontVars, "min-h-screen bg-dt-paper text-dt-ink font-albert max-[1024px]:pb-[74px]")}>
      <BlackNavBar color="inherit"/>
      
      {/* Track this product view in localStorage */}
      <RecentlyViewedTracker product={product} />
      
      <ProductDetails product={product} />
      
      {/* Smart Recommendations Section */}
      {/* <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Recommendations productId={id} />
      </div>
       */}
      {/* Internal linking to related products (lazy loaded) */}
      {/* <Suspense fallback={null}>
        <RelatedProducts productId={id} />
      </Suspense>
       */}
      {/* Recently Viewed Products */}
      <div className={cx(wrap, "pb-24 max-[640px]:pb-16")}>
        <RecentlyViewed currentProductId={id} />
      </div>
      
      {/* JSON-LD Structured Data (SSR) */}
      <ProductJsonLd product={product} siteUrl={site} />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", item: site },
          { name: "Store", item: `${site}/store` },
          { name: product.name, item: `${site}/product/${id}` },
        ]}
      />
      <Footer/>
    </div>
  );
}
