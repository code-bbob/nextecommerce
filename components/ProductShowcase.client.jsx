"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import customFetch from "@/utils/customFetch";
import { getCDNImageUrl } from "@/utils/imageUtils";
import ProductName from "@/components/home/ProductName";
import AddToCart from "@/components/home/AddToCart";
import useAddToCart from "@/components/home/useAddToCart";
import CartSidebar from "@/components/cartSidebar";
import { cx, wrap, sectionL, head, h2, link, meta, price as priceCls, was, stage, stageThumb, skel, skelLine, card, cardHoverStage, cardActions, nameText } from "@/components/home/tw";
import Cta from "@/components/home/Cta";

const formatRs = (n) => Number(n || 0).toLocaleString();

function Price({ price, before, big = false }) {
  return (
    <>
      <span className={cx(priceCls, big && "text-dt-title !font-normal")}>Rs {formatRs(price)}</span>
      {before > price && <span className={was}>Rs {formatRs(before)}</span>}
    </>
  );
}

export default function ProductShowcase() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { add, cartOpen, setCartOpen } = useAddToCart();

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const res = await customFetch(`shop/api/?page=1&page_size=6`);
        const data = await res.json();
        const list = Array.isArray(data?.results) ? data.results : Array.isArray(data) ? data : [];
        const simple = list.slice(0, 6).map((p) => ({
          id: p.product_id ?? p.id,
          name: p.name,
          price: Number(p.price ?? 0),
          before: Number(p.old_price ?? 0),
          image: getCDNImageUrl(p.images?.[0]?.image || p.image || "/placeholder.svg"),
          category: p.category_name || (typeof p.category === "string" ? p.category : "") || p.brandName || "",
          in_stock: Boolean(p.in_stock),
        }));
        if (active) setItems(simple);
      } catch (e) {
        console.error("Failed to load showcase products", e);
        if (active) setItems([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (!loading && items.length === 0) return null;

  const [lead, ...rest] = items;

  const rowPrice = "m-0 flex flex-col items-end gap-0.5 text-right max-[960px]:flex-row max-[960px]:flex-wrap max-[960px]:items-start max-[960px]:gap-3 max-[960px]:text-left";

  return (
    <section className="pt-4" aria-labelledby="dt-latest-title">
      <div className={wrap}>
        <div className={head}>
          <h2 id="dt-latest-title" className={h2}>Latest from Digitech</h2>
          <Cta href="/store" variant="link">Shop all products</Cta>
        </div>

        <div className="grid grid-cols-12 gap-x-8 items-stretch max-[640px]:gap-x-4 max-[960px]:!flex max-[960px]:flex-col max-[960px]:gap-10">
          {loading || !lead ? (
            <div className="col-span-7 flex flex-col gap-6" aria-hidden="true">
              <div className={cx(stage, "aspect-[4/3]")} />
              <div className={cx(skel, skelLine)} style={{ width: "60%" }} />
            </div>
          ) : (
            <article className={cx(card, "col-span-7 flex flex-col gap-6")}>
              <div className={cx(stage, cardHoverStage, "aspect-[4/3]")}>
                <Image src={lead.image} alt="" fill sizes="(min-width: 1536px) 820px, (min-width: 960px) 55vw, 100vw" />
              </div>
              <div className="flex justify-between items-start gap-6 max-[960px]:flex-col max-[960px]:gap-2">
                <div>
                  <ProductName
                    name={lead.name}
                    max={80}
                    href={`/product/${lead.id}`}
                    className="text-dt-title tracking-[-0.01em] leading-tight max-w-[26ch]"
                  />
                  {lead.category && <p className={cx(meta, "m-0")}>{lead.category}</p>}
                </div>
                <p className={rowPrice}>
                  <Price price={lead.price} before={lead.before} big />
                </p>
              </div>
              <div className={cx(cardActions, "flex gap-3")}>
                <AddToCart product={lead} onAdd={add} />
              </div>
            </article>
          )}

          <ul className="col-start-8 col-span-5 m-0 p-0 list-none flex flex-col border-t border-dt-rule">
            {(loading ? Array.from({ length: 5 }) : rest).map((p, i) => (
              <li key={(p && p.id) || i} className="flex-1 border-b border-dt-rule">
                {loading || !p ? (
                  <div className="grid grid-cols-[96px_minmax(0,1fr)_auto] items-center gap-4 h-full py-3" aria-hidden="true">
                    <div className={cx(stage, stageThumb, "w-24 aspect-square")} />
                    <div className={cx(skel, skelLine)} />
                  </div>
                ) : (
                  <article
                    className={cx(
                      card,
                      "grid grid-cols-[96px_minmax(0,1fr)_auto] items-center gap-4 h-full py-3",
                      "max-[960px]:grid-cols-[80px_minmax(0,1fr)] max-[960px]:grid-rows-[auto_auto] max-[960px]:content-center max-[960px]:gap-y-1"
                    )}
                  >
                    <div className={cx(stage, stageThumb, cardHoverStage, "w-24 aspect-square max-[960px]:w-20 max-[960px]:row-span-2 max-[960px]:self-center")}>
                      <Image src={p.image} alt="" fill sizes="96px" />
                    </div>
                    <div>
                      <ProductName name={p.name} max={48} href={`/product/${p.id}`} className={cx(nameText, "leading-[1.35]")} />
                      {p.category && <p className={cx(meta, "m-0")}>{p.category}</p>}
                    </div>
                    <div className="relative z-[1] flex flex-col items-end gap-2 max-[960px]:col-start-2 max-[960px]:flex-row max-[960px]:flex-wrap max-[960px]:items-center max-[960px]:justify-between">
                      <p className={rowPrice}>
                        <Price price={p.price} before={p.before} />
                      </p>
                      <AddToCart product={p} onAdd={add} quiet />
                    </div>
                  </article>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <CartSidebar isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </section>
  );
}
