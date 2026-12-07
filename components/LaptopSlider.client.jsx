"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { getCDNImageUrl } from "@/utils/imageUtils";
import FirstBanners from "@/components/firstBanners";
import ProductName from "@/components/home/ProductName";
import AddToCart from "@/components/home/AddToCart";
import useAddToCart from "@/components/home/useAddToCart";
import CartSidebar from "@/components/cartSidebar";
import { cx, wrap, section, head, h2, link, meta, price, was, stage, skel, skelLine, card, cardHoverStage, cardActions, nameText } from "@/components/home/tw";
import Cta from "@/components/home/Cta";

const plateCls = "flex flex-col gap-4 h-full p-6 max-[960px]:p-4 max-[960px]:gap-3";

const formatRs = (n) => Number(n || 0).toLocaleString();

export default function LaptopGrid() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { add, cartOpen, setCartOpen } = useAddToCart();

  useEffect(() => {
    async function fetchLaptops() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}shop/api/catsearch/laptop/?page=1`);
        if (!res.ok) {
          throw new Error("Failed to fetch laptops");
        }
        const data = await res.json();
        setProducts(data.results.slice(0, 9) || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    fetchLaptops();
  }, []);

  // Eight plates: four across on desktop, two across on a phone, no orphan on either.
  const displayedProducts = loading ? Array.from({ length: 8 }) : products.slice(0, 8);

  return (
    <section className={section} aria-labelledby="dt-laptops-title">
      <div className={wrap}>
        <div className={head}>
          <h2 id="dt-laptops-title" className={h2}>Top selling laptops</h2>
          <Cta href="/laptop" variant="link">All laptops</Cta>
        </div>

        <FirstBanners />

        {(loading || displayedProducts.length > 0) && (
          <ul className="m-0 p-0 list-none grid grid-cols-4 border-t border-l border-dt-rule max-[960px]:grid-cols-2">
            {displayedProducts.map((product, i) => {
              if (!product) {
                return (
                  <li key={i} aria-hidden="true" className="border-r border-b border-dt-rule">
                    <div className={plateCls}>
                      <div className={cx(stage, "aspect-[5/4]")} />
                      <div className={cx(skel, skelLine)} />
                    </div>
                  </li>
                );
              }
              const saving =
                product.old_price && product.old_price > product.price
                  ? Math.round(((product.old_price - product.price) / product.old_price) * 100)
                  : 0;
              const image = product.images?.[0]?.image ? getCDNImageUrl(product.images[0].image) : "";
              const cartProduct = { id: product.product_id, name: product.name, price: Number(product.price || 0), image, in_stock: Boolean(product.in_stock) };
              return (
                <li key={product.product_id} className="border-r border-b border-dt-rule">
                  <article className={cx(card, plateCls)}>
                    <div className={cx(stage, cardHoverStage, "aspect-[5/4]")}>
                      {image ? (
                        <Image
                          src={image}
                          alt=""
                          fill
                          sizes="(min-width: 1536px) 340px, (min-width: 960px) 24vw, 50vw"
                        />
                      ) : null}
                    </div>
                    <div className="flex flex-col gap-2">
                      <ProductName name={product.name || "Product Name"} max={96} href={`/product/${product.product_id}`} className={cx(nameText, "leading-[1.4] min-h-[4.2em]")} />
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <span className={cx(price, "text-dt-lg")}>Rs {formatRs(product.price)}</span>
                        {saving > 0 && (
                          <>
                            <span className={was}>Rs {formatRs(product.old_price)}</span>
                            <span className={meta}>Save {saving}%</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className={cx(cardActions, "mt-auto")}>
                      <AddToCart product={cartProduct} onAdd={add} className="w-full" />
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <CartSidebar isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </section>
  );
}
