"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Copy } from "lucide-react";
import customFetch from "@/utils/customFetch";
import { getCDNImageUrl } from "@/utils/imageUtils";
import { getCachedData } from "@/utils/apiCache";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, sendCartToServer } from "@/redux/cartSlice";
import { getLocalCart, setLocalCart } from "@/utils/localCart";
import CartSidebar from "@/components/cartSidebar";
import SecondBanners from "@/components/secondBanners";
import ProductName from "@/components/home/ProductName";
import { cx, wrap, h2, lede, link, btnNight, stage, skel, skelLine, nameText } from "@/components/home/tw";

function simplifyDeals(apiItems = []) {
  return apiItems
    .filter(Boolean)
    .map((p) => ({
      id: p.product_id ?? p.id ?? String(Math.random()),
      name: p.name,
      subtitle: p.brandName || p.category_name || (typeof p.category === "string" ? p.category : "") || "",
      price: Number(p.price ?? p.deal_price ?? p.final_price ?? 0),
      before: Number(p.before_deal_price ?? p.old_price ?? 0),
      image: getCDNImageUrl(p.images?.[0]?.image || p.image || "/placeholder.svg"),
      // Only a rating customers actually left; no default.
      rating: Number(p.ratings?.stats?.avg_rating ?? 0),
      in_stock: Boolean(p.in_stock),
    }));
}

const formatRs = (n) => Number(n || 0).toLocaleString();

// Coupon from the previous homepage hero, kept with its copy action.
const COUPON_CODE = "FREESHIPPING";

export default function DealsOfDay() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const dispatch = useDispatch();
  const isLoggedIn = useSelector((s) => s.access?.isAuthenticated);

  const handleAdd = (e, p) => {
    e.preventDefault();
    e.stopPropagation();
    if (!p) return;

    // Prevent adding out of stock items
    if (!p.in_stock) {
      return;
    }

    const cartItem = {
      product_id: p.id,
      price: p.price,
      image: p.image,
      name: p.name,
      quantity: 1,
    };
    dispatch(addToCart(cartItem));
    if (isLoggedIn) {
      dispatch(sendCartToServer(cartItem));
    } else {
      const local = getLocalCart();
      const i = local.findIndex((it) => it.product_id === cartItem.product_id);
      if (i !== -1) local[i].quantity += 1; else local.push(cartItem);
      setLocalCart(local);
    }
    setIsCartOpen(true);
  };

  const copyCoupon = async () => {
    try {
      await navigator.clipboard.writeText(COUPON_CODE);
      setCopyStatus("Copied to your clipboard");
    } catch (_) {
      setCopyStatus("Could not copy, select the code instead");
    }
    setTimeout(() => setCopyStatus(""), 2400);
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const data = await getCachedData(
          'shop/api/deals/?page=1',
          () => customFetch(`shop/api/deals/?page=1`).then(r => r.json()),
          10 * 60 * 1000 // 10 minute cache
        );
        const list = Array.isArray(data?.results) ? data.results : Array.isArray(data) ? data : [];
        const simple = simplifyDeals(list).slice(0, 12);
        if (active) setItems(simple);
      } catch (e) {
        console.error("Failed to load deals for carousel", e);
        if (active) setItems([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const board = loading ? Array.from({ length: 4 }) : items.slice(0, 6);

  return (
    <section
      aria-labelledby="deals"
      className="mt-36 max-[960px]:mt-24 max-[640px]:mt-[72px] py-24 max-[960px]:py-16 bg-dt-night text-dt-nightink"
    >
      <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      <div className={cx(wrap, "grid grid-cols-12 gap-x-8 gap-y-16 items-start max-[640px]:gap-x-4 max-[960px]:!flex max-[960px]:flex-col max-[960px]:gap-10")}>
        <div className="col-span-4 sticky top-[228px] flex flex-col gap-6 max-[960px]:static">
          <h2 id="deals" className={h2}>Deals of the day</h2>
          <p className={cx(lede, "!mt-0 !text-dt-nightmuted")}>Picked just for you</p>

          <div className="flex items-center justify-between gap-4 py-4 pr-4 pl-6 border border-dashed border-dt-nightrule rounded-[10px]">
            <div>
              <p role="status" aria-live="polite" className="m-0 text-dt-nightmuted text-dt-sm">{copyStatus || "Use code"}</p>
              <code className="block mt-0.5 text-dt-nightink font-albert font-semibold text-dt-lg leading-[1.2] tracking-[0.02em]">{COUPON_CODE}</code>
            </div>
            <button type="button" onClick={copyCoupon} className={btnNight} aria-label={`Copy coupon code ${COUPON_CODE}`}>
              <Copy size={16} aria-hidden="true" /> Copy
            </button>
          </div>

          <Link
            href="/deals"
            className={cx(link, "self-start text-dt-nightink decoration-dt-nightrule hover:decoration-current focus-visible:outline-dt-focusnight")}
          >
            See every deal
          </Link>
        </div>

        <ul className="col-start-5 col-span-8 m-0 p-0 list-none border-t border-dt-nightrule max-[960px]:w-full">
          {!loading && items.length === 0 && (
            <li className="text-dt-nightmuted py-10">No deals are running today. New ones appear here as they start.</li>
          )}
          {board.map((p, idx) => (
            <li key={(p && p.id) || idx} className="border-b border-dt-nightrule">
              {loading || !p ? (
                <div className="grid grid-cols-[128px_minmax(0,1fr)_auto] items-center gap-6 py-6 max-[960px]:grid-cols-[96px_minmax(0,1fr)] max-[960px]:gap-4" aria-hidden="true">
                  <div className={cx(stage, "!rounded-[10px] w-32 aspect-square max-[960px]:w-24")} />
                  <div className={cx(skel, skelLine, "!bg-dt-night2")} />
                </div>
              ) : (
                <article className="grid grid-cols-[128px_minmax(0,1fr)_auto] items-center gap-6 py-6 max-[960px]:grid-cols-[96px_minmax(0,1fr)] max-[960px]:gap-4">
                  <Link
                    href={`/product/${p.id}`}
                    className={cx(stage, "!rounded-[10px] w-32 aspect-square max-[960px]:w-24")}
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <Image src={p.image} alt="" fill loading="lazy" sizes="128px" />
                  </Link>
                  <Link
                    href={`/product/${p.id}`}
                    className="group relative block rounded-[10px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focusnight focus-visible:outline-offset-[3px]"
                  >
                    <ProductName
                      name={p.name}
                      max={56}
                      className={cx(nameText, "leading-[1.4] group-hover:underline group-hover:decoration-1 group-hover:underline-offset-[0.25em]")}
                    />
                    <p className="mt-1 mb-0 text-dt-nightmuted text-dt-sm">
                      {[p.subtitle, p.rating > 0 ? `rated ${p.rating.toFixed(1)} of 5` : ""].filter(Boolean).join(", ")}
                    </p>
                  </Link>
                  <div className="flex flex-col items-end gap-2 text-right max-[960px]:col-span-full max-[960px]:flex-row max-[960px]:flex-wrap max-[960px]:items-center max-[960px]:justify-between max-[960px]:text-left">
                    <span className="font-albert font-light text-dt-figure leading-none tracking-[-0.03em] tabular-nums whitespace-nowrap max-[960px]:text-dt-section">
                      Rs {formatRs(p.price)}
                    </span>
                    {p.before > p.price && (
                      <>
                        <span className="text-dt-nightmuted text-dt-sm whitespace-nowrap">
                          MRP <s className="tabular-nums">Rs {formatRs(p.before)}</s>
                        </span>
                        <span className="text-dt-accent text-dt-sm font-semibold whitespace-nowrap">You save Rs {formatRs(p.before - p.price)}</span>
                      </>
                    )}
                    <button type="button" className={btnNight} onClick={(e) => handleAdd(e, p)} disabled={!p.in_stock}>
                      {p.in_stock ? "Add to cart" : "Out of stock"}
                    </button>
                  </div>
                </article>
              )}
            </li>
          ))}
        </ul>

        <SecondBanners />
      </div>
    </section>
  );
}
