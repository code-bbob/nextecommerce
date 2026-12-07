"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Plus, ShoppingBag, ChevronLeft, ChevronRight, Star } from "lucide-react";
import CartSidebar from "@/components/cartSidebar";
import useAddToCart from "@/components/home/useAddToCart";
import { cx, heading, btn, btnDark } from "@/components/home/tw";

const fmt = (n) => Number(n || 0).toLocaleString();
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2";
const card = "rounded-[20px] bg-dt-white ring-1 ring-[oklch(17.5%_0.01_255/0.06)]";

function SectionHead({ id, title, note, children }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-8 max-[640px]:mb-6">
      <div className="min-w-0">
        <h2 id={id} className={cx(heading, "text-dt-section")}>{title}</h2>
        {note && <p className="m-0 mt-3 text-dt-md text-dt-ink2 max-w-[52ch]">{note}</p>}
      </div>
      {children}
    </div>
  );
}

/* ---------- Pairs well with: tick the extras, add them in one go ---------- */
export function PairsWell({ product, items }) {
  const { add, cartOpen, setCartOpen } = useAddToCart();
  const [picked, setPicked] = useState(() => new Set(items.map((p) => p.id)));
  const [added, setAdded] = useState(false);
  const chosen = items.filter((p) => picked.has(p.id));
  const total = chosen.reduce((n, p) => n + p.price, 0);

  if (!items.length) return null;

  const toggle = (id) => {
    setAdded(false);
    setPicked((s) => {
      const next = new Set(s);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };
  const addAll = () => {
    chosen.forEach((p) => add(p, { open: false }));
    setAdded(true);
    setCartOpen(true);
  };

  return (
    <section aria-labelledby="pairs-h">
      <CartSidebar isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      <SectionHead id="pairs-h" title="Pairs well with it" note={`Extras that go with a ${String(product?.category || "purchase").toLowerCase()}, all in stock. Untick anything you don't need.`} />

      <div className={cx(card, "p-6 grid grid-cols-[minmax(0,1fr)_300px] gap-8 items-center max-[1100px]:!flex max-[1100px]:flex-col max-[1100px]:items-stretch max-[640px]:p-4 max-[640px]:gap-5")}>
        <ul className="m-0 p-0 list-none grid gap-3 grid-cols-4 max-[1280px]:grid-cols-2 max-[480px]:!flex max-[480px]:flex-col">
          {items.map((p) => {
            const on = picked.has(p.id);
            return (
              <li key={p.id} className="min-w-0">
                <div
                  className={cx(
                    "relative h-full flex flex-col p-3 rounded-2xl transition-[box-shadow,background-color] duration-150 max-[480px]:flex-row max-[480px]:items-center max-[480px]:gap-3",
                    on ? "bg-dt-paper ring-2 ring-dt-ink" : "bg-dt-white ring-1 ring-dt-rule"
                  )}
                >
                  <label className="absolute top-3 right-3 z-[1] cursor-pointer max-[480px]:static max-[480px]:order-3 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-dt-focus rounded-md">
                    <input type="checkbox" checked={on} onChange={() => toggle(p.id)} className="sr-only" />
                    <span className="sr-only">Include {p.name}</span>
                    <span
                      aria-hidden="true"
                      className={cx(
                        "inline-grid place-items-center w-6 h-6 rounded-md transition-colors duration-150",
                        on ? "bg-dt-black text-dt-onblack" : "bg-dt-white ring-1 ring-dt-rule"
                      )}
                    >
                      {on && <Check size={15} />}
                    </span>
                  </label>
                  <Link href={`/product/${p.id}`} className={cx("relative block aspect-square rounded-xl bg-dt-paper2 overflow-hidden max-[480px]:w-16 max-[480px]:flex-none", focus)} tabIndex={-1} aria-hidden="true">
                    <Image src={p.image} alt="" fill sizes="200px" className="object-contain p-[12%] mix-blend-multiply" />
                  </Link>
                  <div className="pt-3 flex-1 min-w-0 flex flex-col max-[480px]:pt-0">
                    <Link href={`/product/${p.id}`} className={cx("text-dt-sm leading-[1.4] line-clamp-2 min-h-[2.8em] hover:underline underline-offset-[0.2em] rounded-sm max-[480px]:min-h-0", focus)}>
                      {p.name}
                    </Link>
                    <p className="m-0 mt-auto pt-2 font-semibold tabular-nums">Rs {fmt(p.price)}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="flex flex-col gap-4 p-6 rounded-2xl bg-dt-paper max-[640px]:p-5">
          <p className="m-0 text-dt-sm text-dt-ink2">
            {chosen.length ? `${chosen.length} ${chosen.length === 1 ? "extra" : "extras"} selected` : "Nothing selected"}
          </p>
          <p className="m-0 font-light text-dt-figure leading-none tracking-[-0.03em] tabular-nums">Rs {fmt(total)}</p>
          <button type="button" onClick={addAll} disabled={!chosen.length} className={cx(btn, "w-full !min-h-14 !text-base disabled:!bg-dt-paper2 disabled:!text-dt-muted disabled:!shadow-none")}>
            {added ? <Check size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
            {added ? "Added to cart" : chosen.length > 1 ? `Add ${chosen.length} to cart` : "Add to cart"}
          </button>
          <p className="m-0 text-dt-xs text-dt-muted">Added separately from the {String(product?.category || "item").toLowerCase()} above.</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- A product card with its own add button ---------- */
function RecCard({ p, onAdd, badge }) {
  const off = p.oldPrice > p.price ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;
  return (
    <article className={cx(card, "group relative flex flex-col h-full p-3 transition-[box-shadow,transform] duration-200 ease-dt hover:-translate-y-0.5 hover:shadow-dt-nav motion-reduce:transition-none motion-reduce:hover:translate-y-0")}>
      <div className="relative aspect-square rounded-2xl bg-dt-paper2 overflow-hidden">
        <Image src={p.image} alt="" fill sizes="(max-width: 640px) 60vw, 280px" className="object-contain p-[10%] mix-blend-multiply transition-transform [transition-duration:420ms] ease-dt group-hover:scale-[1.04] motion-reduce:transition-none" />
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 pointer-events-none">
          {badge && <span className="px-2.5 py-1 rounded-full bg-dt-orange text-dt-ink text-xs font-bold leading-none tabular-nums">{badge}</span>}
          {off > 0 && <span className="px-2.5 py-1 rounded-full bg-dt-black text-dt-onblack text-xs font-semibold leading-none tabular-nums">{off}% off</span>}
        </div>
      </div>
      <div className="flex flex-col gap-1.5 flex-1 px-1 pt-4">
        <h3 className="m-0 !font-albert font-normal text-[0.9375rem] leading-[1.4] line-clamp-2 min-h-[2.8em]">
          <Link href={`/product/${p.id}`} className={cx("rounded-sm after:absolute after:inset-0 after:rounded-[20px]", focus)}>
            {p.name}
          </Link>
        </h3>
        {p.rating > 0 && (
          <p className="m-0 inline-flex items-center gap-1 text-dt-sm text-dt-ink2 tabular-nums">
            <Star size={14} aria-hidden="true" className="fill-dt-orange text-dt-orange" />
            {p.rating.toFixed(1)}
            <span className="sr-only"> out of 5</span>
          </p>
        )}
        <p className="m-0 mt-auto pt-2 flex flex-wrap items-baseline gap-x-2">
          <span className="text-dt-lg font-semibold tabular-nums">Rs {fmt(p.price)}</span>
          {off > 0 && <s className="text-dt-sm text-dt-muted tabular-nums">Rs {fmt(p.oldPrice)}</s>}
        </p>
      </div>
      <div className="relative z-[1] px-1 pt-3 pb-1">
        <button type="button" onClick={() => onAdd(p)} className={cx(btnDark, "w-full !min-h-11")} aria-label={`Add ${p.name} to cart`}>
          <ShoppingBag size={16} aria-hidden="true" />
          Add to cart
        </button>
      </div>
    </article>
  );
}

/* ---------- Worth the step up: the next tier, priced against this one ---------- */
export function StepUp({ product, items }) {
  const { add, cartOpen, setCartOpen } = useAddToCart();
  if (!items.length) return null;
  const base = Number(product?.price) || 0;
  return (
    <section aria-labelledby="stepup-h">
      <CartSidebar isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      <SectionHead id="stepup-h" title="Worth the step up" note="In stock, in the same range, for a little more." />
      <ul className="m-0 p-0 list-none grid grid-cols-3 gap-4 max-[960px]:grid-cols-2 max-[640px]:gap-2.5">
        {items.map((p) => (
          <li key={p.id}>
            <RecCard p={p} onAdd={add} badge={p.price > base ? `+Rs ${fmt(p.price - base)}` : null} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Similar picks: a rail of close alternatives ---------- */
export function Similar({ items }) {
  const { add, cartOpen, setCartOpen } = useAddToCart();
  const rail = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const check = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
    check();
    el.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      el.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [items]);

  if (!items.length) return null;
  const go = (dir) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: "smooth" });
  const arrow = "inline-grid place-items-center w-11 h-11 rounded-full bg-dt-white ring-1 ring-dt-rule hover:bg-dt-black hover:text-dt-onblack hover:ring-dt-black disabled:opacity-40 disabled:hover:bg-dt-white disabled:hover:text-dt-ink disabled:hover:ring-dt-rule transition-colors duration-200";

  return (
    <section aria-labelledby="similar-h">
      <CartSidebar isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      <SectionHead id="similar-h" title="Similar picks" note="Close alternatives at around the same price.">
        <div className={cx("flex gap-2 flex-none max-[640px]:hidden", edge.start && edge.end && "!hidden")}>
          <button type="button" onClick={() => go(-1)} disabled={edge.start} aria-label="Scroll back" className={cx(arrow, focus)}>
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => go(1)} disabled={edge.end} aria-label="Scroll forward" className={cx(arrow, focus)}>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </SectionHead>
      <ul ref={rail} className="m-0 p-0 list-none flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 -mb-4 [scrollbar-width:none] max-[640px]:gap-2.5">
        {items.map((p) => (
          <li key={p.id} className="flex-none w-[264px] snap-start max-[640px]:w-[200px]">
            <RecCard p={p} onAdd={add} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- When there are only a few: step-ups and alternatives in one row ---------- */
export function MoreToConsider({ product, stepUp, similar }) {
  const { add, cartOpen, setCartOpen } = useAddToCart();
  const base = Number(product?.price) || 0;
  const all = [...stepUp.map((p) => ({ p, badge: p.price > base ? `+Rs ${fmt(p.price - base)}` : null })), ...similar.map((p) => ({ p, badge: null }))];
  if (!all.length) return null;
  return (
    <section aria-labelledby="more-h">
      <CartSidebar isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      <SectionHead
        id="more-h"
        title="More to consider"
        note={stepUp.length ? "In stock now. The orange tag shows how much more a step up costs." : "In stock now, at around the same price."}
      />
      <ul className="m-0 p-0 list-none grid grid-cols-4 gap-4 max-[1100px]:grid-cols-3 max-[800px]:grid-cols-2 max-[640px]:gap-2.5">
        {all.map(({ p, badge }) => (
          <li key={p.id}>
            <RecCard p={p} onAdd={add} badge={badge} />
          </li>
        ))}
      </ul>
    </section>
  );
}
