import publicFetch from "@/utils/publicFetch";
import { DealsPageClient } from "./deals-page-client";

// Force dynamic rendering so query-based pagination works in production
export const dynamic = "force-dynamic";

// ISR - Revalidate every 1 hour
export const revalidate = 3600;

export async function generateMetadata() {
  return {
    title: 'Deals of the Day | Best Tech Offers in Nepal | Digitech',
    description: 'Discover amazing daily deals on laptops, smartphones & accessories in Nepal. Limited time offers, huge discounts, official warranty and cash on delivery across Nepal.',
    keywords: 'laptop deals Nepal, smartphone offers Nepal, tech discounts Nepal, best prices laptops Nepal',
    alternates: { canonical: '/deals' },
  };
}

// Fetch deals server-side with full query support
async function getInitialDeals(queryParams) {
  try {
    const qs = new URLSearchParams();
    const page = parseInt(queryParams?.page) || 1;
    qs.set("page", page.toString());

    // Map filters from URL to backend API expectations
    if (queryParams?.ordering) qs.set("ordering", queryParams.ordering);
    if (queryParams?.rating) qs.set("rating", queryParams.rating);
    if (queryParams?.min_rating) qs.set("min_rating", queryParams.min_rating);
    if (queryParams?.min_price) qs.set("min_price", queryParams.min_price);
    if (queryParams?.max_price) qs.set("max_price", queryParams.max_price);
    const brand = queryParams?.brand ?? queryParams?.brand_name;
    if (brand) qs.set("brand", brand);

    const response = await publicFetch(`shop/api/deals/?${qs.toString()}`, {
      next: { revalidate: 3600 },
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to fetch deals:', error);
    return {
      results: [],
      count: 0,
      total_pages: 0,
      current_page: 1,
      links: { next: null, previous: null },
    };
  }
}

// Server Component - Fetches data instantly
export default async function DealsPage({ searchParams }) {
  // In Next.js 15, searchParams is a Promise
  const params = await searchParams;
  const pageNum = parseInt(params?.page) || 1;

  // Fetch server-side using current query params so pagination + filters persist
  const initialDeals = await getInitialDeals(params);

  return <DealsPageClient initialProducts={initialDeals} currentPage={pageNum} />;
}
