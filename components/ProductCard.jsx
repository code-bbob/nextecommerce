'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Star, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDispatch, useSelector } from 'react-redux';
import { useState } from 'react';
import { addToCart, sendCartToServer } from '@/redux/cartSlice';
import { getLocalCart, setLocalCart } from '@/utils/localCart';
import { useNavigationProgress } from '@/hooks/useNavigationProgress';
import { getCDNImageUrl } from '@/utils/imageUtils';

export default function ProductCard(product) {
  const dispatch = useDispatch();
  const isLoggedIn = useSelector((state) => state.access.isAuthenticated);
  const router = useNavigationProgress();

  const handleAddToCart = (e) => {
    e.stopPropagation();
    e.preventDefault();

    // Prevent adding out of stock items
    if (!product.in_stock) {
      return;
    }

    const cartItem = {
      product_id: product.product_id,
      price: product.price,
      image: getCDNImageUrl(product.images?.[0]?.image || product.main_image),
      name: product.name || product.product_name,
      quantity: 1,
    };

    dispatch(addToCart(cartItem));

    if (isLoggedIn) {
      dispatch(sendCartToServer(cartItem));
    } else {
      const localCart = getLocalCart();
      const existingIndex = localCart.findIndex(
        (item) => item.product_id === product.product_id
      );
      if (existingIndex !== -1) {
        localCart[existingIndex].quantity += 1;
      } else {
        localCart.push(cartItem);
      }
      setLocalCart(localCart);
    }
  };

  const displayName = product.name || product.product_name;
  const displayImage =
    getCDNImageUrl(product.images?.[0]?.image || product.main_image) ||
    '/placeholder.svg';
  const displayPrice = product.discounted_price || product.price;
  const oldPrice = product.old_price;
  const rating = product.ratings?.stats?.avg_rating || 0;

  return (
    <Link
      href={`/product/${product.product_id}`}
      prefetch
      onMouseEnter={() => router.prefetch(`/product/${product.product_id}`)}
      className="group relative flex flex-col h-full p-3 rounded-[20px] bg-dt-white ring-1 ring-[oklch(17.5%_0.01_255/0.06)] font-albert text-dt-ink transition-[box-shadow,transform] duration-200 ease-dt hover:-translate-y-0.5 hover:shadow-dt-nav focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2 motion-reduce:transition-none"
    >
      {/* Deal Badge */}
      {product.deal && (
        <div className="absolute top-5 left-5 z-20">
          <span className="inline-block px-2.5 py-1 rounded-full bg-dt-orange text-dt-ink text-xs font-bold leading-none">
            Sale
          </span>
        </div>
      )}

      {/* Image Container */}
      <div className="relative aspect-square rounded-2xl overflow-hidden bg-dt-paper2">
        <Image
          src={displayImage}
          alt={displayName}
          fill
          style={{ objectFit: 'contain' }}
          className="p-[10%] mix-blend-multiply transition-transform [transition-duration:420ms] ease-dt group-hover:scale-[1.04] motion-reduce:transition-none"
          sizes="(max-width: 640px) 100px, (max-width: 1024px) 150px, 200px"
          loading="lazy"
          quality={80}
        />
      </div>

      {/* Content Container */}
      <div className="px-1 pt-4 flex flex-col flex-grow">
        {/* Product Title */}
        <h3 className="m-0 mb-1.5 !font-albert font-normal text-[0.9375rem] leading-[1.4] line-clamp-2 min-h-[2.8em]">
          {displayName}
        </h3>

        {/* Rating Section */}
        {rating > 0 && (
          <div className="flex items-center gap-1 mb-2">
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <span
                  key={i}
                  className={`text-sm ${
                    i < Math.floor(rating) ? 'text-dt-orange' : 'text-dt-paper3'
                  }`}
                >
                  ★
                </span>
              ))}
            </div>
            <span className="text-xs font-medium text-dt-ink2 ml-1 tabular-nums">
              {rating.toFixed(1)}
            </span>
          </div>
        )}

        {/* Price Section */}
        <div className="mt-auto pt-2 mb-3">
          <div className="flex flex-wrap-reverse items-baseline gap-x-2">
            {oldPrice && oldPrice > displayPrice && (
              <div className="text-dt-sm line-through text-dt-muted tabular-nums">
                Rs {oldPrice.toLocaleString()}
              </div>
            )}
            <div className="text-dt-lg font-semibold tabular-nums">
              Rs {displayPrice.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Add to Cart Button */}
        <Button
          size="sm"
          onClick={handleAddToCart}
          disabled={!product.in_stock}
          className="w-full min-h-11 rounded-full bg-dt-black text-dt-onblack text-dt-sm font-semibold hover:bg-dt-orange hover:text-dt-ink transition-colors duration-200 disabled:bg-dt-paper2 disabled:text-dt-muted disabled:cursor-not-allowed"
        >
          {product.in_stock && <ShoppingCart className="mr-2 h-4 w-4" aria-hidden="true" />}
          {product.in_stock ? 'Add to cart' : 'Out of stock'}
        </Button>
      </div>
    </Link>
  );
}
