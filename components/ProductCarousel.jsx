'use client';

import { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from '@/components/ProductCard';

export default function ProductCarousel({ products, title, icon: Icon }) {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    const ref = scrollRef.current;
    if (ref) {
      ref.addEventListener('scroll', checkScroll);
      return () => ref.removeEventListener('scroll', checkScroll);
    }
  }, [products]);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -400 : 400;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  if (!products || products.length === 0) return null;

  return (
    <section className="pt-20 max-[960px]:pt-14">
      <div className="flex items-baseline gap-3 mb-8 pr-32 max-[640px]:mb-6">
        <h2 className="m-0 !font-heading font-normal tracking-[-0.022em] leading-[1.08] text-dt-section text-dt-ink">{title}</h2>
        <span className="text-dt-sm text-dt-muted tabular-nums">{products.length}</span>
      </div>

      <div className="relative group">
        {/* Left Navigation Button */}
        <button
          onClick={() => scroll('left')}
          disabled={!canScrollLeft}
          className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-white shadow-lg border transition-all ${
            canScrollLeft
              ? 'border-gray-300 hover:bg-gray-100 text-gray-700 opacity-0 group-hover:opacity-100'
              : 'border-gray-200 text-gray-400 cursor-not-allowed opacity-0'
          }`}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Right Navigation Button */}
        <button
          onClick={() => scroll('right')}
          disabled={!canScrollRight}
          className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-white shadow-lg border transition-all ${
            canScrollRight
              ? 'border-gray-300 hover:bg-gray-100 text-gray-700 opacity-0 group-hover:opacity-100'
              : 'border-gray-200 text-gray-400 cursor-not-allowed opacity-0'
          }`}
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-4 -mb-4 max-[640px]:gap-2.5"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {products.map((product) => (
            <div key={product.product_id} className="flex-none w-[248px] snap-start max-[640px]:w-[200px]">
              <ProductCard {...product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
