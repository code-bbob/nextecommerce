"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import customFetch from "@/utils/customFetch";
import { getCDNImageUrl } from "@/utils/imageUtils";
import { getCachedData } from "@/utils/apiCache";
import ProductName from "@/components/home/ProductName";
import AddToCart from "@/components/home/AddToCart";
import useAddToCart from "@/components/home/useAddToCart";
import CartSidebar from "@/components/cartSidebar";
import { cx, wrap, section, head, h2, link, iconBtn, meta, price, stage, skel, skelLine, card, cardHoverStage, cardActions, nameText } from "@/components/home/tw";
import Cta from "@/components/home/Cta";

const itemCls = "flex flex-col gap-2 h-full";

const formatRs = (n) => Number(n || 0).toLocaleString();

export default function MinimalProductGrid() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [edges, setEdges] = useState({ start: true, end: false });
  const railRef = useRef(null);
  const { add, cartOpen, setCartOpen } = useAddToCart();

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const data = await getCachedData(
          'shop/api/?page=1',
          () => customFetch(`shop/api/?page=1`).then(r => r.json()),
          10 * 60 * 1000 // 10 minute cache
        );
        const list = Array.isArray(data?.results) ? data.results : Array.isArray(data) ? data : [];
        // The first six of this feed lead "Latest from Digitech" above; the rail continues from the seventh.
        const source = list.length > 6 ? list.slice(6, 18) : list.slice(0, 12);
        const simple = source.map((p) => ({
          id: p.product_id ?? p.id,
          name: p.name,
          price: Number(p.price ?? 0),
          before: Number(p.old_price ?? 0),
          image: getCDNImageUrl(p.images?.[0]?.image || p.image || "/placeholder.svg"),
          in_stock: Boolean(p.in_stock),
          tag: p.category_name || (typeof p.category === "string" ? p.category : "") || p.brandName || "",
        }));
        if (active) setItems(simple);
      } catch (e) {
        console.error("Failed to load curated strip", e);
        if (active) setItems([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const syncEdges = () => {
    const el = railRef.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  };

  useEffect(() => {
    syncEdges();
  }, [items, loading]);

  const scrollByPage = (dir) => {
    const el = railRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
  };

  if (!loading && items.length === 0) return null;

  return (
    <section id="curated" className="pt-4" aria-labelledby="dt-trending-title">
      <div className={wrap}>
        <div className={head}>
          <h2 id="dt-trending-title" className={h2}>Trending now</h2>
          <div className="flex flex-wrap items-center gap-3">
            <Cta href="/store" variant="link">Shop all</Cta>
            <div className="flex gap-2 max-[960px]:hidden">
              <button type="button" className={iconBtn} onClick={() => scrollByPage(-1)} disabled={edges.start} aria-label="Scroll trending products back">
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <button type="button" className={iconBtn} onClick={() => scrollByPage(1)} disabled={edges.end} aria-label="Scroll trending products forward">
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1536px] mx-auto">
        <ul
          className={cx(
            "m-0 list-none grid grid-flow-col auto-cols-[minmax(15rem,calc((100%_-_96px)/4.4))] gap-8 overflow-x-auto snap-x snap-mandatory overscroll-x-contain",
            "px-12 scroll-px-12 pb-4 [scrollbar-width:thin] [scrollbar-color:theme(colors.dt.rule)_transparent]",
            "max-[960px]:auto-cols-[64%] max-[960px]:px-6 max-[960px]:scroll-px-6 max-[640px]:px-4 max-[640px]:scroll-px-4 max-[640px]:gap-4",
            "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-4"
          )}
          ref={railRef} onScroll={syncEdges} tabIndex={0} aria-label="Trending products">
          {(loading ? Array.from({ length: 6 }) : items).map((p, i) => (
            <li key={(p && p.id) || i} className="snap-start">
              {loading || !p ? (
                <div className={itemCls} aria-hidden="true">
                  <div className={cx(stage, "aspect-[4/5] mb-2")} />
                  <div className={cx(skel, skelLine)} />
                </div>
              ) : (
                <article className={cx(card, itemCls)}>
                  <div className={cx(stage, cardHoverStage, "aspect-[4/5] mb-2")}>
                    <Image src={p.image} alt="" fill loading="lazy" sizes="(min-width: 960px) 300px, 62vw" />
                  </div>
                  <div>
                    <ProductName name={p.name} max={44} href={`/product/${p.id}`} className={cx(nameText, "leading-[1.4] min-h-[2.8em]")} />
                    {p.tag && <p className={cx(meta, "m-0")}>{p.tag}</p>}
                  </div>
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className={cx(price, "text-dt-lg")}>Rs {formatRs(p.price)}</span>
                    {p.before > p.price && <span className={meta}>Save Rs {formatRs(p.before - p.price)}</span>}
                  </div>
                  <div className={cx(cardActions, "mt-auto")}>
                    <AddToCart product={p} onAdd={add} className="w-full" />
                  </div>
                </article>
              )}
            </li>
          ))}
        </ul>
      </div>
      <CartSidebar isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </section>
  );
}
