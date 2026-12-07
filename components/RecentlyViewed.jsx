'use client';

import { Clock } from 'lucide-react';
import ProductCarousel from '@/components/ProductCarousel';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';

export default function RecentlyViewed({ currentProductId }) {
  const { recentlyViewed, clearRecentlyViewed } = useRecentlyViewed();

  // Filter out current product
  const filteredProducts = recentlyViewed.filter(
    (product) => product.product_id !== currentProductId
  );

  if (filteredProducts.length === 0) {
    return null;
  }

  return (
    <div className="relative">
      <button
        onClick={clearRecentlyViewed}
        className="absolute top-[96px] right-0 z-10 max-[640px]:top-[76px] text-dt-sm font-medium text-dt-ink2 underline underline-offset-[0.25em] hover:text-dt-ink max-[960px]:top-[64px]"
      >
        Clear history
      </button>
      <ProductCarousel
        products={filteredProducts.slice(0, 15)}
        title="Recently Viewed"
        icon={Clock}
      />
    </div>
  );
}
