// Product structured data for search engines (price, stock, brand, images, ratings)
import { getCDNImageUrl } from "@/utils/imageUtils";
import { plainText } from "@/lib/seo";

export default function ProductJsonLd({ product, siteUrl }) {
  if (!product) return null;
  const images = (product.images || []).map((img) => getCDNImageUrl(img?.image)).filter(Boolean);
  const brand = product.brand?.name || product.brandName || undefined;
  const rawPrice = product.price ?? product.current_price;
  const price = rawPrice == null ? undefined : Number(String(rawPrice).replace(/[^0-9.]/g, "")) || undefined;
  const availability = (product.in_stock ?? true) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock";
  const url = `${siteUrl}/product/${product.product_id ?? product.id ?? product.slug}`;
  const reviews = Array.isArray(product.reviews) ? product.reviews : [];
  const ratingValue = Number(product.rating || product.average_rating) || 0;
  const reviewCount = Number(product.review_count || reviews.length) || 0;

  const json = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: product.name,
    url,
    description: plainText(product.meta_description || product.description, 5000) || undefined,
    image: images.length ? images : undefined,
    sku: product.sku || product.product_id,
    brand: brand ? { "@type": "Brand", name: brand } : undefined,
    category: product.category?.name || product.categoryName || undefined,
    offers: price
      ? {
          "@type": "Offer",
          url,
          priceCurrency: "NPR",
          price,
          availability,
          itemCondition: "https://schema.org/NewCondition",
          seller: { "@id": `${siteUrl}/#store` },
        }
      : undefined,
    // A rating is only valid with the number of reviews behind it
    aggregateRating:
      ratingValue && reviewCount ? { "@type": "AggregateRating", ratingValue, reviewCount, bestRating: 5, worstRating: 1 } : undefined,
    review: reviews.length
      ? reviews.slice(0, 10).map((r) => ({
          "@type": "Review",
          reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 },
          author: { "@type": "Person", name: r.author || r.user_name || "Customer" },
          datePublished: r.date || r.created_at,
          reviewBody: plainText(r.comment || r.text, 1000),
        }))
      : undefined,
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(json) }} />;
}

// JSON inside a <script> must never contain "</script>" or similar; escaping "<" makes that impossible
export const safeJson = (data) => JSON.stringify(data).replace(/</g, "\\u003c");
