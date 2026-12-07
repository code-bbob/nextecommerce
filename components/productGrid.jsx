"use client"

import Image from "next/image"
import { memo } from "react"
import { SearchX, RotateCcw, Star } from "lucide-react"
import CartSidebar from "@/components/cartSidebar"
import ProductName from "@/components/home/ProductName"
import AddToCart from "@/components/home/AddToCart"
import useAddToCart from "@/components/home/useAddToCart"
import { useNavigationProgress } from "@/hooks/useNavigationProgress"
import { getCDNImageUrl } from "@/utils/imageUtils"
import { fontVars } from "@/components/home/fonts"
import { cx, stage, cardHoverStage, cardActions, nameText, btnDark, skel } from "@/components/home/tw"

const formatRs = (n) => Number(n || 0).toLocaleString()

// A product card: the name is the card's link (it stretches over the whole card), the button adds to the cart.
const cardCls = cx(
  "group relative flex flex-col h-full p-3 rounded-[20px] bg-dt-white ring-1 ring-[oklch(17.5%_0.01_255/0.06)]",
  "transition-[box-shadow,transform] duration-200 ease-dt hover:-translate-y-0.5 hover:shadow-dt-nav motion-reduce:transition-none motion-reduce:hover:translate-y-0"
)

function SkeletonCard() {
  return (
    <div className={cx(cardCls, "hover:translate-y-0 hover:shadow-none")} aria-hidden="true">
      <div className={cx(stage, "aspect-square !rounded-2xl animate-pulse")} />
      <div className="flex flex-col gap-2 px-1 pt-4">
        <div className={cx(skel, "h-4 w-4/5 animate-pulse")} />
        <div className={cx(skel, "h-4 w-2/5 animate-pulse")} />
        <div className={cx(skel, "h-11 mt-3 !rounded-full animate-pulse")} />
      </div>
    </div>
  )
}

function ProductGrid({ products, isLoading = false, gridCols = 5, onResetFilters }) {
  const router = useNavigationProgress()
  const { add, cartOpen, setCartOpen } = useAddToCart()

  const cols =
    gridCols === 4
      ? "grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
      : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"

  return (
    <>
      <CartSidebar isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      <ul className={cx(fontVars, "m-0 p-0 list-none grid gap-4 font-albert text-dt-ink max-[640px]:gap-2.5", cols)}>
        {isLoading
          ? Array.from({ length: 8 }).map((_, i) => (
              <li key={`skeleton-${i}`}>
                <SkeletonCard />
              </li>
            ))
          : products?.map((product) => {
              const href = `/product/${product.product_id}`
              const image = getCDNImageUrl(product.images?.[0]?.image) || "/placeholder.svg"
              const price = Number(product.price || 0)
              const old = Number(product.old_price || 0)
              const saving = old > price ? Math.round(((old - price) / old) * 100) : 0
              const rating = Number(product.ratings?.stats?.avg_rating || 0)
              const inStock = Boolean(product.in_stock)
              const cartProduct = { id: product.product_id, name: product.name, price, image, in_stock: inStock }
              return (
                <li key={product.product_id}>
                  <article
                    className={cardCls}
                    onMouseEnter={() => router.prefetch?.(href)}
                    onFocus={() => router.prefetch?.(href)}
                  >
                    <div className={cx(stage, cardHoverStage, "aspect-square !rounded-2xl [&_img]:!p-[10%]")}>
                      <Image
                        src={image}
                        alt=""
                        fill
                        loading="lazy"
                        quality={80}
                        sizes="(min-width: 1280px) 300px, (min-width: 768px) 30vw, 50vw"
                        className="transition-transform [transition-duration:420ms] ease-dt group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                      <div className="absolute top-2.5 left-2.5 z-[1] flex flex-wrap gap-1.5 pointer-events-none">
                        {product.deal && (
                          <span className="px-2.5 py-1 rounded-full bg-dt-orange text-dt-ink text-xs font-bold leading-none">Sale</span>
                        )}
                        {saving > 0 && (
                          <span className="px-2.5 py-1 rounded-full bg-dt-black text-dt-onblack text-xs font-semibold leading-none tabular-nums">
                            {saving}% off
                          </span>
                        )}
                        {!inStock && (
                          <span className="px-2.5 py-1 rounded-full bg-dt-white text-dt-muted text-xs font-semibold leading-none ring-1 ring-dt-rule">
                            Out of stock
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5 flex-1 px-1 pt-4">
                      <ProductName
                        name={product.name || "Product"}
                        max={70}
                        href={href}
                        className={cx(nameText, "!text-[0.9375rem] leading-[1.4] min-h-[2.8em] max-[640px]:!text-dt-sm")}
                      />
                      {rating > 0 && (
                        <p className="m-0 inline-flex items-center gap-1 text-dt-sm text-dt-ink2 tabular-nums">
                          <Star size={14} aria-hidden="true" className="fill-dt-orange text-dt-orange" />
                          {rating.toFixed(1)}
                          <span className="sr-only"> out of 5</span>
                        </p>
                      )}
                      <p className="m-0 mt-auto pt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="text-dt-lg font-semibold tabular-nums whitespace-nowrap max-[640px]:text-dt-md">Rs {formatRs(price)}</span>
                        {old > price && (
                          <span className="text-dt-muted text-dt-sm line-through tabular-nums whitespace-nowrap">Rs {formatRs(old)}</span>
                        )}
                      </p>
                    </div>

                    <div className={cx(cardActions, "px-1 pt-3 pb-1")}>
                      <AddToCart product={cartProduct} onAdd={add} className="w-full max-[640px]:!px-2 max-[640px]:!text-xs" />
                    </div>
                  </article>
                </li>
              )
            })}

        {products?.length === 0 && !isLoading && (
          <li className="col-span-full">
            <div className="flex flex-col items-center text-center px-6 py-20 rounded-3xl bg-dt-white ring-1 ring-[oklch(17.5%_0.01_255/0.06)]">
              <span className="inline-grid place-items-center w-16 h-16 mb-6 rounded-full bg-dt-paper2 text-dt-muted">
                <SearchX size={28} aria-hidden="true" />
              </span>
              <h2 className="m-0 !font-heading font-normal text-dt-index tracking-[-0.02em]">No products found</h2>
              <p className="mt-3 mb-8 max-w-[38ch] text-dt-ink2">
                Nothing matches these filters. Loosen the price range or clear the filters to see everything.
              </p>
              <button
                type="button"
                onClick={() => (onResetFilters ? onResetFilters() : router.push("/store"))}
                className={btnDark}
              >
                <RotateCcw size={16} aria-hidden="true" />
                Clear filters
              </button>
            </div>
          </li>
        )}
      </ul>
    </>
  )
}

export default memo(ProductGrid)
