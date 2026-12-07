"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Star } from "lucide-react";

import ProductActions from "@/components/ProductActions.client";
import ProductImageCarousel from "@/components/ProductImageCarousel.client";
import { shortName } from "@/components/home/ProductName";
import { cx, wrap } from "@/components/home/tw";

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2";

export default function ProductTopSection({ product }) {
  const avgRating = Number(product?.ratings?.stats?.avg_rating ?? 0);
  const totalRatings = Number(product?.ratings?.stats?.total_ratings ?? 0);
  const [selectedColorId, setSelectedColorId] = useState(null);
  const brand = product?.brandName;

  return (
    <section className={cx(wrap, "pt-6 max-[960px]:pt-3")}>
      <nav aria-label="Breadcrumb">
        <ol className="m-0 p-0 list-none flex flex-wrap items-center gap-1.5 text-dt-sm text-dt-muted">
          <li className="flex items-center gap-1.5">
            <Link href="/" className={cx("rounded-sm hover:text-dt-ink hover:underline underline-offset-[0.25em]", focus)}>Home</Link>
            <ChevronRight size={14} aria-hidden="true" className="opacity-50" />
          </li>
          <li className="flex items-center gap-1.5">
            <Link href="/store" className={cx("rounded-sm hover:text-dt-ink hover:underline underline-offset-[0.25em]", focus)}>Store</Link>
            <ChevronRight size={14} aria-hidden="true" className="opacity-50" />
          </li>
          {brand && (
            <li className="flex items-center gap-1.5">
              <Link
                href={`/search?q=${encodeURIComponent(brand.toLowerCase())}`}
                className={cx("rounded-sm hover:text-dt-ink hover:underline underline-offset-[0.25em]", focus)}
              >
                {brand}
              </Link>
              <ChevronRight size={14} aria-hidden="true" className="opacity-50" />
            </li>
          )}
          <li aria-current="page" className="text-dt-ink font-medium min-w-0 max-w-[48ch] truncate">
            {shortName(product?.name, 48)}
          </li>
        </ol>
      </nav>

      <div
        className={cx(
          "grid grid-cols-12 gap-x-10 items-start mt-6",
          "max-[1024px]:!flex max-[1024px]:flex-col max-[1024px]:gap-6 max-[960px]:mt-4"
        )}
      >
        {/* Gallery */}
        <div className="col-span-7 min-w-0 w-full">
          <ProductImageCarousel productName={product?.name} images={product?.images || []} activeColorId={selectedColorId} />
        </div>

        {/* Purchase panel */}
        <div className="col-span-5 min-w-0 w-full p-8 rounded-3xl bg-dt-white ring-1 ring-[oklch(17.5%_0.01_255/0.06)] shadow-dt-soft max-[640px]:p-5 max-[640px]:rounded-[20px]">
          {(brand || product?.seriesName) && (
            <p className="m-0 mb-4 flex flex-wrap items-center gap-2 text-dt-sm">
              {brand && (
                <Link
                  href={`/search?q=${encodeURIComponent(brand.toLowerCase())}`}
                  className={cx("inline-flex items-center h-8 px-3 rounded-full bg-dt-black text-dt-onblack font-semibold hover:bg-dt-orange hover:text-dt-ink transition-colors duration-200", focus)}
                >
                  {brand}
                </Link>
              )}
              {product?.seriesName && <span className="text-dt-ink2">{product.seriesName} series</span>}
            </p>
          )}

          {/* The full name leads; the search phrasing stays in the heading, set quieter */}
          <h1 className="m-0 !font-albert font-semibold text-dt-xl leading-[1.3] tracking-[-0.01em] text-dt-ink [overflow-wrap:anywhere] text-pretty max-[640px]:text-dt-lg">
            {product?.name}
            <span className="block mt-2 text-dt-sm font-normal tracking-normal text-dt-muted">Price in Nepal | Buy online</span>
          </h1>

          <a
            href="#reviews"
            className={cx("mt-4 inline-flex items-center gap-2 text-dt-sm text-dt-ink2 rounded-sm hover:text-dt-ink group/rv", focus)}
          >
            <span className="flex gap-0.5" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={16}
                  className={i < Math.round(avgRating) ? "fill-dt-orange text-dt-orange" : "fill-dt-paper3 text-dt-paper3"}
                />
              ))}
            </span>
            {totalRatings > 0 ? (
              <span className="tabular-nums underline-offset-[0.25em] group-hover/rv:underline">
                <span className="font-semibold text-dt-ink">{avgRating.toFixed(1)}</span>
                <span className="sr-only"> out of 5</span> from {totalRatings} review{totalRatings === 1 ? "" : "s"}
              </span>
            ) : (
              <span className="underline underline-offset-[0.25em]">No reviews yet, write one</span>
            )}
          </a>

          <ProductActions product={product} selectedColorId={selectedColorId} onColorSelect={setSelectedColorId} />
        </div>
      </div>
    </section>
  );
}
