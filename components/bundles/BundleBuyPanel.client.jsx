"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { ShoppingBag, Check } from "lucide-react";
import { addToCart, sendCartToServer } from "@/redux/cartSlice";
import { getLocalCart, setLocalCart } from "@/utils/localCart";
import { getCDNImageUrl } from "@/utils/imageUtils";
import CartSidebar from "@/components/cartSidebar";
import { cx, btn } from "@/components/home/tw";
import { rs } from "@/lib/bundles";

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2";

// Adds every product in the kit as an ordinary cart line; checkout takes the saving off while the full set is there
export default function BundleBuyPanel({ bundle }) {
  const dispatch = useDispatch();
  const isLoggedIn = useSelector((s) => s.access?.isAuthenticated);
  const [cartOpen, setCartOpen] = useState(false);
  const [added, setAdded] = useState(false);
  // The drawer is rendered on <body>: inside the sticky column it would sit under the navbar
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // One colour choice per product that comes in colours, starting on its first
  const [colors, setColors] = useState(() =>
    Object.fromEntries(bundle.items.filter((it) => it.product.colors.length).map((it) => [it.product.product_id, it.product.colors[0].id]))
  );

  const soldOut = bundle.items.filter((it) => !it.product.in_stock);
  const count = bundle.items.reduce((n, it) => n + it.quantity, 0);

  const addKit = () => {
    if (!bundle.available) return;
    const local = isLoggedIn ? null : getLocalCart();
    for (const it of bundle.items) {
      const p = it.product;
      const color = p.colors.find((c) => c.id === colors[p.product_id]) || null;
      const line = {
        product_id: p.product_id,
        price: p.price,
        image: getCDNImageUrl(color?.image || p.image),
        name: p.name,
        quantity: it.quantity,
        variant: color?.name,
        selected_color_id: color?.id ?? null,
        selected_color_name: color?.name ?? null,
        selected_variant_id: null,
        selected_variant_name: null,
      };
      dispatch(addToCart(line));
      if (isLoggedIn) {
        dispatch(sendCartToServer(line));
      } else {
        const i = local.findIndex(
          (x) =>
            x.product_id === line.product_id &&
            (x.selected_color_id ?? null) === line.selected_color_id &&
            (x.selected_variant_id ?? null) === null &&
            (x.variant ?? null) === (line.variant ?? null) &&
            !x.isAuctionPrice
        );
        if (i !== -1) local[i].quantity += line.quantity;
        else local.push(line);
      }
    }
    if (local) setLocalCart(local);
    setAdded(true);
    setCartOpen(true);
  };

  return (
    <div className="rounded-3xl bg-dt-white ring-1 ring-[oklch(17.5%_0.01_255/0.06)] shadow-dt-soft p-7 max-[640px]:p-5 max-[640px]:rounded-[20px]">
      <h2 className="m-0 text-dt-xs font-semibold uppercase tracking-[0.12em] text-dt-muted">What's in the kit</h2>

      <ul className="m-0 mt-4 p-0 list-none flex flex-col divide-y divide-dt-rule">
        {bundle.items.map((it) => {
          const p = it.product;
          const chosen = p.colors.find((c) => c.id === colors[p.product_id]);
          return (
            <li key={p.product_id} className="py-4 first:pt-0 last:pb-0">
              <div className="flex gap-4">
                <div className="relative flex-none w-16 h-16 rounded-2xl bg-dt-paper2">
                  <Image src={getCDNImageUrl(chosen?.image || p.image)} alt="" fill sizes="64px" className="object-contain p-1.5 mix-blend-multiply" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      href={`/product/${p.product_id}`}
                      className={cx("m-0 text-dt-sm font-semibold leading-[1.35] line-clamp-2 rounded-sm hover:underline underline-offset-[0.2em]", focus)}
                    >
                      {it.quantity > 1 ? `${it.quantity} × ` : ""}{p.name}
                    </Link>
                    <span className="flex-none text-dt-sm tabular-nums text-dt-ink2">{rs(p.price * it.quantity)}</span>
                  </div>
                  {it.why && <p className="m-0 mt-1 text-dt-xs text-dt-muted leading-[1.45] text-pretty">{it.why}</p>}
                  {!p.in_stock && <p className="m-0 mt-1 text-dt-xs font-semibold text-[oklch(50%_0.18_28)]">Out of stock</p>}
                </div>
              </div>

              {p.colors.length > 1 && (
                <fieldset className="m-0 mt-3 ml-20 p-0 border-0 min-w-0">
                  <legend className="sr-only">Colour for {p.name}</legend>
                  <div className="flex flex-wrap gap-1.5">
                    {p.colors.map((c) => {
                      const on = colors[p.product_id] === c.id;
                      return (
                        <label
                          key={c.id}
                          className={cx(
                            "relative inline-flex items-center min-h-9 px-3 rounded-full text-dt-xs font-semibold cursor-pointer select-none",
                            "ring-1 transition-[background-color,color,box-shadow] duration-200 ease-dt motion-reduce:transition-none",
                            "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-dt-focus has-[:focus-visible]:outline-offset-2",
                            on ? "bg-dt-black text-dt-onblack ring-dt-black" : "bg-dt-white text-dt-ink2 ring-dt-rule hover:ring-dt-ink"
                          )}
                        >
                          <input
                            type="radio"
                            name={`color-${p.product_id}`}
                            value={c.id}
                            checked={on}
                            onChange={() => setColors((s) => ({ ...s, [p.product_id]: c.id }))}
                            className="sr-only"
                          />
                          {c.name}
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              )}
            </li>
          );
        })}
      </ul>

      <dl className="m-0 mt-6 pt-5 border-t border-dt-rule flex flex-col gap-2 text-dt-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-dt-ink2">Bought separately</dt>
          <dd className="m-0 tabular-nums line-through text-dt-muted">{rs(bundle.list_price)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-dt-ink2">Bundle saving</dt>
          <dd className="m-0 font-semibold tabular-nums">−{rs(bundle.saving)}</dd>
        </div>
        <div className="flex justify-between items-baseline gap-4 mt-2 pt-4 border-t border-dt-rule">
          <dt className="text-dt-md font-semibold">You pay</dt>
          <dd className="m-0 font-light text-dt-figure leading-none tracking-[-0.03em] tabular-nums">{rs(bundle.price)}</dd>
        </div>
      </dl>

      <button type="button" onClick={addKit} disabled={!bundle.available} className={cx(btn, "w-full mt-6 !min-h-14 !text-base")}>
        {added ? <Check size={18} aria-hidden="true" /> : <ShoppingBag size={18} aria-hidden="true" />}
        {!bundle.available ? "Out of stock" : added ? "Added. Add another kit" : `Add all ${count} to cart`}
      </button>
      <p className="m-0 mt-3 text-dt-xs text-dt-muted text-center text-pretty" aria-live="polite">
        {bundle.available
          ? `The ${rs(bundle.saving)} comes off at checkout while all ${count} items are in your cart.`
          : `${soldOut.map((it) => it.product.name).join(", ")} ${soldOut.length === 1 ? "is" : "are"} out of stock right now.`}
      </p>

      {mounted && createPortal(<CartSidebar isOpen={cartOpen} onClose={() => setCartOpen(false)} />, document.body)}
    </div>
  );
}
