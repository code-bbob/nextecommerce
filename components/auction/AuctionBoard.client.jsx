"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ChevronRight } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { addToCart, sendCartToServer } from "@/redux/cartSlice";
import { getLocalCart, setLocalCart } from "@/utils/localCart";
import { getCDNImageUrl } from "@/utils/imageUtils";
import CartSidebar from "@/components/cartSidebar";
import { cx, wrap, heading, btn, btnDark, stage } from "@/components/home/tw";

// How the auction works (the server runs the same rule, shop.models.Auction):
// the price falls steadily from start_price by drop_amount every drop_hours, to the paisa, and stops at floor_price.
// The page never asks the server for the price: it runs the rule against the server's clock, so every browser shows
// the same price whatever its own clock says. It only polls for what the clock can't tell: an auction being sold.
// An order pays the price at the moment it is placed, rounded up to the rupee.

const STATUS_POLL_MS = 8000;
// .env may give the URL with or without a trailing slash
const backendBaseUrl = (process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000").replace(/\/+$/, "");
// Money off reads green, as savings do across the shop; orange stays for buying
const saved = "text-[oklch(50%_0.13_150)]";
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2";

const rs = (n) => Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 });

// ---- The price rule, the clock, and how times read ----

// Price at a moment (ms, server time), unrounded
function priceAt(a, ms) {
  const elapsed = Math.max(0, (ms - Date.parse(a.starts_at)) / 1000);
  const fallen = (a.drop_amount * elapsed) / (a.drop_hours * 3600);
  return Math.max(a.floor_price, a.start_price - fallen);
}

// Rupees and paisa as shown: rounded down to the paisa, as the server shows it
function splitPaisa(price) {
  const paisa = Math.floor(price * 100 + 1e-6);
  return [Math.floor(paisa / 100), String(paisa % 100).padStart(2, "0")];
}

// When the price reaches the floor (ms, server time)
const floorAt = (a) =>
  Date.parse(a.starts_at) + ((a.start_price - a.floor_price) / a.drop_amount) * a.drop_hours * 3600 * 1000;

function stateAt(a, ms) {
  if (a.state === "sold" || a.state === "cancelled") return a.state;
  if (ms < Date.parse(a.starts_at)) return "scheduled";
  if (a.ends_at && ms >= Date.parse(a.ends_at)) return "ended";
  return "live";
}

// The price a finished or upcoming auction shows; null while it's live and ticking
function settledPrice(a, state, ms) {
  if (state === "live") return null;
  if (state === "sold") return a.sold_price ?? priceAt(a, ms);
  if (state === "scheduled") return a.start_price;
  return a.ends_at ? priceAt(a, Date.parse(a.ends_at)) : priceAt(a, ms);
}

function duration(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d) return `${d}d ${h}h`;
  if (h) return `${h}h ${m}m`;
  return `${m}m ${s % 60}s`;
}

// "9:52 am", "Tomorrow 11:52 pm", "Wed 3:10 pm"
function clockTime(ms, nowMs) {
  const t = new Date(ms);
  const time = t.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }).toLowerCase();
  const day = (d) => new Date(d).toDateString();
  if (day(ms) === day(nowMs)) return time;
  if (day(ms) === day(nowMs + 86400000)) return `tomorrow ${time}`;
  if (day(ms) === day(nowMs - 86400000)) return `yesterday ${time}`;
  return `${t.toLocaleDateString("en-IN", { weekday: "short" })} ${time}`;
}

function rateText(a) {
  const perHour = a.drop_amount / a.drop_hours;
  return perHour >= 1 ? `Rs ${rs(perHour)} an hour` : `Rs ${rs(a.drop_amount)} every ${a.drop_hours} hours`;
}

// The server's clock: offset from this browser's, measured on each fetch (taking half the round trip as the delay)
function useServerClock() {
  const offset = useRef(0);
  const sync = useCallback((serverNow, sentAt) => {
    const receivedAt = Date.now();
    offset.current = Date.parse(serverNow) + (receivedAt - sentAt) / 2 - receivedAt;
  }, []);
  const now = useCallback(() => Date.now() + offset.current, []);
  return useMemo(() => ({ sync, now }), [sync, now]);
}

// Server time, refreshed every second: for countdowns, states and the chart, which don't need more
function useSecondTick(clock) {
  const [ms, setMs] = useState(() => clock.now());
  useEffect(() => {
    const id = setInterval(() => setMs(clock.now()), 1000);
    return () => clearInterval(id);
  }, [clock]);
  return ms;
}

// ---- Pieces ----

// A price that rolls: each digit is a strip of 0-9 that slides to its value, so as the price falls its digits drop
// into place from above. Built and moved by hand each frame, outside React: React renders the spans empty and never
// touches their contents, so the once-a-second re-render can't fight the frame loop over them.
function makeRoller(el, ms) {
  let cols = [];
  let shape = "";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ease = `${ms}ms cubic-bezier(0.16, 1, 0.3, 1)`;
  // Each window is as wide as the digit it shows (this face's digits differ in width), and the width moves with the roll
  const place = (col, d, animate) => {
    const t = animate ? `transform ${ease}` : "none";
    col.strip.style.transition = t;
    col.win.style.transition = animate ? `width ${ease}` : "none";
    col.strip.style.transform = `translateY(${-d}em)`;
    col.win.style.width = `${col.widths[d]}em`;
    col.d = d;
  };
  return (text) => {
    const nextShape = text.replace(/\d/g, "0");
    if (nextShape !== shape) {
      // A digit more or fewer: lay the columns out again
      shape = nextShape;
      el.textContent = "";
      const fontSize = parseFloat(getComputedStyle(el).fontSize) || 16;
      cols = [...text].map((ch) => {
        if (!/\d/.test(ch)) {
          const s = document.createElement("span");
          s.textContent = ch;
          el.appendChild(s);
          return null;
        }
        const win = document.createElement("span");
        win.className = "inline-block h-[1em] overflow-hidden align-top";
        const strip = document.createElement("span");
        strip.className = "flex flex-col items-start";
        for (let d = 0; d < 10; d++) {
          const cell = document.createElement("span");
          cell.className = "block h-[1em]";
          cell.textContent = d;
          strip.appendChild(cell);
        }
        win.appendChild(strip);
        el.appendChild(win);
        return { win, strip, ch, d: null, widths: null };
      });
      // Measure once laid out, in em so it holds when the size changes with the window
      cols.forEach((col) => {
        if (!col) return;
        col.widths = [...col.strip.children].map((c) => c.getBoundingClientRect().width / fontSize);
        place(col, Number(col.ch), false);
      });
      return;
    }
    [...text].forEach((ch, i) => {
      const col = cols[i];
      if (!col) return;
      const d = Number(ch);
      if (d === col.d) return;
      // Falling digits slide down into place; a wrap (0 to 9) would roll the long way round, so it jumps
      place(col, d, !reduce && d < col.d);
    });
  };
}

function RollingPrice({ auction, clock, frozen, className, paisaClassName }) {
  const wholeRef = useRef(null);
  const paisaRef = useRef(null);
  useLayoutEffect(() => {
    // Rupee digits change rarely and roll slowly; paisa change several times a second, so they roll fast enough to read
    const whole = makeRoller(wholeRef.current, 450);
    const paisa = makeRoller(paisaRef.current, 160);
    let last = "";
    const draw = (price) => {
      const [w, p] = splitPaisa(price);
      const text = `${w}.${p}`;
      if (text === last) return;
      last = text;
      whole(rs(w));
      paisa(p);
    };
    if (frozen != null) {
      draw(frozen);
      return;
    }
    let raf;
    const frame = () => {
      draw(priceAt(auction, clock.now()));
      raf = requestAnimationFrame(frame);
    };
    frame();
    return () => cancelAnimationFrame(raf);
  }, [auction, clock, frozen]);

  return (
    <span className={cx("inline-flex items-baseline leading-none tabular-nums whitespace-nowrap", className)}>
      <span className="text-[0.4em] text-dt-muted mr-[0.25em] tracking-normal">Rs</span>
      <span ref={wholeRef} aria-hidden="true" />
      <span className={cx("inline-flex", paisaClassName)} aria-hidden="true">
        .<span ref={paisaRef} />
      </span>
    </span>
  );
}

// How much it has come down since the start, ticking with the price: "▼ Rs 2.34"
function LiveOff({ auction, clock, frozen, className }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    let last = "";
    const draw = (price) => {
      const [w, p] = splitPaisa(Math.max(0, auction.start_price - price));
      const text = `Rs ${rs(w)}.${p}`;
      if (text !== last && ref.current) ref.current.textContent = last = text;
    };
    if (frozen != null) {
      draw(frozen);
      return;
    }
    let raf;
    const frame = () => {
      draw(priceAt(auction, clock.now()));
      raf = requestAnimationFrame(frame);
    };
    frame();
    return () => cancelAnimationFrame(raf);
  }, [auction, clock, frozen]);
  return (
    <span className={cx("inline-flex items-center gap-1 tabular-nums whitespace-nowrap", saved, className)}>
      <ArrowDown size="1em" strokeWidth={2.5} aria-hidden="true" />
      <span ref={ref} />
    </span>
  );
}

// The auction being watched
function Stage({ auction, clock, nowMs, inCart, onAdd, flip = false, first = false }) {
  const { product } = auction;
  const state = stateAt(auction, nowMs);
  const live = state === "live";
  const settled = settledPrice(auction, state, nowMs);
  const price = settled ?? priceAt(auction, nowMs);
  const stopped = live && nowMs >= floorAt(auction);
  const normal = Math.max(product.price || 0, auction.start_price);
  const below = normal > 0 ? Math.floor(((normal - price) / normal) * 100) : 0;
  const started = Date.parse(auction.starts_at);

  const lead = {
    live: stopped ? "The price has stopped falling" : "Live now",
    scheduled: `Starts ${clockTime(started, nowMs)}, in ${duration(started - nowMs)}`,
    sold: `Sold ${auction.sold_at ? clockTime(Date.parse(auction.sold_at), nowMs) : ""}`,
    ended: "Ended without a buyer",
  }[state];

  return (
    <article aria-labelledby={`auction-${auction.id}-name`} className="rounded-3xl bg-dt-white ring-1 ring-[oklch(17.5%_0.01_255/0.06)] shadow-dt-soft overflow-hidden max-[640px]:rounded-[20px]">
      {/* Panels alternate: photo left and details right, then the other way round. Phones always put the photo first */}
      <div
        className={cx(
          "grid gap-12 p-4 max-[760px]:grid-cols-1 max-[760px]:gap-6 max-[760px]:px-4",
          flip ? "grid-cols-[minmax(0,6fr)_minmax(0,5fr)] pl-12" : "grid-cols-[minmax(0,5fr)_minmax(0,6fr)] pr-12"
        )}
      >
        <Link
          href={`/product/${product.product_id}`}
          className={cx(stage, "block aspect-[5/4] max-[760px]:aspect-[4/3]", flip && "order-2 max-[760px]:order-none", !live && "[&_img]:grayscale", focus)}
        >
          <Image src={getCDNImageUrl(product.image)} alt={product.name} fill priority={first} sizes="(max-width: 760px) 100vw, 45vw" />
        </Link>

        <div className="flex flex-col justify-center min-w-0 py-4 max-[760px]:px-2 max-[760px]:py-0">
          <p className={cx("m-0 flex items-center gap-2 text-dt-sm", live ? "text-dt-ink2" : "text-dt-muted")}>
            {live && !stopped && <span aria-hidden="true" className="w-2 h-2 rounded-full bg-dt-orange" />}
            {lead}
          </p>
          <h2 id={`auction-${auction.id}-name`} className={cx(heading, "mt-2 text-dt-hero")}>
            <Link href={`/product/${product.product_id}`} className={cx("rounded-sm hover:underline underline-offset-[0.15em] decoration-1", focus)}>
              {product.name}
            </Link>
          </h2>

          <div className="mt-7">
            <span className="sr-only">Price now: Rs {rs(Math.ceil(price))}</span>
            <RollingPrice
              key={auction.id}
              auction={auction}
              clock={clock}
              frozen={settled}
              className={cx("font-light tracking-[-0.045em] text-[clamp(2.75rem,4.6vw,5.25rem)]", !live && "text-dt-muted")}
              paisaClassName="text-[0.42em] tracking-[-0.01em] text-dt-orange2"
            />
          </div>
          {state !== "scheduled" && (
            <p className="m-0 mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-dt-md">
              <LiveOff key={auction.id} auction={auction} clock={clock} frozen={settled} className="font-semibold" />
              <span className="text-dt-ink2">
                since {clockTime(started, nowMs)}, from Rs {rs(auction.start_price)}
              </span>
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            {live && inCart ? (
              <Link href="/checkout" className={btnDark}>Go to checkout</Link>
            ) : (
              <button type="button" onClick={() => onAdd(auction)} disabled={!live} className={btn}>
                {live ? `Add to cart at Rs ${rs(Math.ceil(price))}` : state === "sold" ? "Sold" : state === "scheduled" ? "Not started yet" : "Ended"}
              </button>
            )}
            <p className="m-0 max-w-[28ch] text-dt-sm text-dt-ink2 text-pretty">
              {live && inCart
                ? "It's in your cart. The first order placed gets it."
                : live
                  ? "Only one unit. The first order placed gets it."
                  : state === "scheduled"
                    ? `Starts at Rs ${rs(auction.start_price)}.`
                    : "Keep an eye on this page for the next one."}
            </p>
          </div>
        </div>
      </div>

      <dl className="m-0 grid grid-cols-3 border-t border-dt-rule bg-dt-paper [&>div+div]:border-l [&>div+div]:border-dt-rule max-[640px]:grid-cols-1 max-[640px]:[&>div+div]:border-l-0 max-[640px]:[&>div+div]:border-t">
        {[
          ["Falls by", state === "live" && stopped ? "Not falling now" : rateText(auction)],
          ["Normal price", `Rs ${rs(normal)}`],
          ["Below normal", below > 0 ? `${below}%` : "Under 1%"],
        ].map(([term, value]) => (
          <div key={term} className="px-6 py-4 min-w-0 max-[640px]:flex max-[640px]:items-baseline max-[640px]:justify-between max-[640px]:gap-4 max-[640px]:py-3">
            <dt className="text-dt-xs text-dt-muted max-[640px]:text-dt-sm">{term}</dt>
            <dd className="m-0 mt-0.5 font-semibold tabular-nums whitespace-nowrap">{value}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

const RULES = [
  ["The price falls every second", "Each auction starts at a set price and drops a little every second until someone orders it. Wait, and it gets cheaper, but someone else might order first."],
  ["One unit, first order wins", "Adding it to your cart doesn't reserve it. Whoever places the order first gets it, and it's marked sold for everyone else straight away."],
  ["You pay the price when you order", "Checkout charges the price at that moment, rounded up to the rupee. Since it only falls, that's never more than when you added it."],
];

export default function AuctionBoard() {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const dispatch = useDispatch();
  const isLoggedIn = useSelector((s) => s.access.isAuthenticated);
  const cartItems = useSelector((s) => s.cart.items);
  const clock = useServerClock();
  const nowMs = useSecondTick(clock);

  const inCart = useCallback(
    (productId) => cartItems.some((i) => i.product_id === productId && i.isAuctionPrice),
    [cartItems]
  );
  const inCartRef = useRef(inCart);
  inCartRef.current = inCart;

  const load = useCallback(async () => {
    const sentAt = Date.now();
    const res = await fetch(`${backendBaseUrl}/shop/api/auction/`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    clock.sync(data.server_now, sentAt);
    setAuctions(data.results || []);
  }, [clock]);

  useEffect(() => {
    load()
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, [load]);

  // Sales and new auctions reach every open page here; the price itself needs no polling
  const auctionsRef = useRef(auctions);
  auctionsRef.current = auctions;
  useEffect(() => {
    if (loading || failed) return;
    let stopped = false;
    const poll = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const sentAt = Date.now();
        const res = await fetch(`${backendBaseUrl}/shop/api/auction/status/`, { cache: "no-store" });
        if (!res.ok || stopped) return;
        const data = await res.json();
        clock.sync(data.server_now, sentAt);
        const current = auctionsRef.current;
        const known = new Set(current.map((a) => a.id));
        if (data.auctions.length !== current.length || data.auctions.some((s) => !known.has(s.id))) {
          await load(); // one added or taken off: fetch the list again
          return;
        }
        const byId = new Map(data.auctions.map((s) => [s.id, s]));
        let changed = false;
        const next = current.map((a) => {
          const s = byId.get(a.id);
          if (!s || s.state === a.state || (s.state !== "sold" && s.state !== "cancelled")) return a;
          changed = true;
          if (s.state === "sold" && inCartRef.current(a.product.product_id)) {
            toast.error(`Someone else ordered the ${a.product.name} first.`, { duration: 6000 });
          }
          return { ...a, state: s.state, sold_at: s.sold_at, sold_price: s.sold_price };
        });
        if (changed) setAuctions(next);
      } catch {
        // try again on the next tick
      }
    };
    const id = setInterval(poll, STATUS_POLL_MS);
    const onVisible = () => document.visibilityState === "visible" && poll();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [loading, failed, clock, load]);

  const handleAdd = (auction) => {
    const { product } = auction;
    if (inCart(product.product_id)) return;
    // The most the order can cost: the price only falls, and checkout charges it as it is then
    const price = Math.ceil(priceAt(auction, clock.now()));
    const cartItem = {
      product_id: product.product_id,
      price,
      image: getCDNImageUrl(product.image),
      name: product.name,
      quantity: 1,
      isAuctionPrice: true,
    };
    dispatch(addToCart(cartItem));
    if (isLoggedIn) dispatch(sendCartToServer(cartItem));
    else setLocalCart([...getLocalCart(), cartItem]);
    toast.success(`Added at Rs ${rs(price)}. Place your order before someone else does.`);
    setCartOpen(true);
  };

  const rank = { live: 0, scheduled: 1, sold: 2, ended: 3 };
  const lots = auctions
    .filter((a) => stateAt(a, nowMs) !== "cancelled")
    .sort((a, b) => rank[stateAt(a, nowMs)] - rank[stateAt(b, nowMs)] || Date.parse(a.starts_at) - Date.parse(b.starts_at));
  // First: the live one furthest below its start. The rest follow in order: live, coming up, sold, ended
  const live = lots.filter((a) => stateAt(a, nowMs) === "live");
  const lead = live.length
    ? live.reduce((best, a) => ((a.start_price - priceAt(a, nowMs)) / a.start_price > (best.start_price - priceAt(best, nowMs)) / best.start_price ? a : best))
    : lots[0];
  const ordered = lead ? [lead, ...lots.filter((a) => a !== lead)] : [];

  return (
    <div className={cx(wrap, "pt-8 max-[960px]:pt-4")}>
      <CartSidebar isOpen={cartOpen} onClose={() => setCartOpen(false)} />

      <nav aria-label="Breadcrumb">
        <ol className="m-0 p-0 list-none flex flex-wrap items-center gap-1.5 text-dt-sm text-dt-muted">
          <li className="flex items-center gap-1.5">
            <Link href="/" className={cx("rounded-sm hover:text-dt-ink hover:underline underline-offset-[0.25em]", focus)}>Home</Link>
            <ChevronRight size={14} aria-hidden="true" className="opacity-50" />
          </li>
          <li><span aria-current="page" className="text-dt-ink font-medium">Auction</span></li>
        </ol>
      </nav>

      <header className="mt-5 mb-8 max-[960px]:mb-6">
        <h1 className={cx(heading, "text-dt-section")}>Auction</h1>
        <p className="m-0 mt-3 max-w-[52ch] text-dt-ink2 text-pretty">
          One unit at a time, priced lower every second until someone orders it. Wait for a better price if you like, but
          anyone watching can order first.
        </p>
      </header>

      {loading ? (
        <div className="h-[560px] rounded-3xl bg-dt-paper2 animate-pulse motion-reduce:animate-none" aria-label="Loading auctions" />
      ) : failed ? (
        <div className="py-16">
          <p className="m-0 text-dt-ink2">Auctions couldn't load. Check your connection and refresh the page.</p>
        </div>
      ) : ordered.length ? (
        <div className="flex flex-col gap-8 max-[640px]:gap-6">
          {ordered.map((a, i) => (
            <Stage
              key={a.id}
              auction={a}
              clock={clock}
              nowMs={nowMs}
              inCart={inCart(a.product.product_id)}
              onAdd={handleAdd}
              flip={i % 2 === 1}
              first={i === 0}
            />
          ))}
        </div>
      ) : (
        <div className="py-16 px-8 rounded-3xl bg-dt-paper2">
          <p className="m-0 max-w-[44ch] text-dt-ink2">Nothing is up for auction right now. New ones appear here the moment they start.</p>
          <Link href="/deals" className={cx(btnDark, "mt-6")}>See today's deals</Link>
        </div>
      )}

      <section aria-labelledby="how-h" className="mt-16 max-[640px]:mt-12">
        <h2 id="how-h" className="m-0 !font-albert text-dt-lg font-semibold tracking-[-0.01em]">How it works</h2>
        <dl className="m-0 mt-5 grid grid-cols-3 gap-x-10 gap-y-6 border-t border-dt-rule pt-6 max-[960px]:grid-cols-1">
          {RULES.map(([term, text]) => (
            <div key={term} className="min-w-0">
              <dt className="font-semibold">{term}</dt>
              <dd className="m-0 mt-1.5 max-w-[42ch] text-dt-sm text-dt-ink2 text-pretty">{text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
