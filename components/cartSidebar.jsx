"use client"

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, LockKeyhole } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import Image from "next/image";
import { cx, btn } from "@/components/home/tw";
import { fontVars } from "@/components/home/fonts";
import { updateQuantity, removeFromCart } from '@/redux/cartSlice';
import { updateCartItemOnServer, removeCartItemOnServer } from '@/redux/cartSlice';
import { getLocalCart,setLocalCart } from "@/utils/localCart";
import { toast, Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { fetchCartFromServer } from "@/redux/cartSlice";
import { getCDNImageUrl } from "@/utils/imageUtils";
import publicFetch from "@/utils/publicFetch";
import useAddToCart from "@/components/home/useAddToCart";
import useBundleSaving from "@/hooks/useBundleSaving";

export default function CartSidebar({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items);
  // The server never sees the cart (it lives in the browser), so the first render shows it empty on both sides
  // and the real items appear once the page has hydrated. This keeps React's hydration check from failing.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const items = hydrated ? cartItems : [];
  const isLoggedIn = useSelector((state) => state.access.isAuthenticated);
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const bundleQuote = useBundleSaving(items);
  const total = Math.max(0, subtotal - (bundleQuote.saving || 0));
  const sidebarRef = useRef(null);
  const router = useRouter();

  const buildIdentity = (item) => ({
    cart_item_id: item.id ?? null,
    product_id: item.product_id,
    selected_color_id: item.selected_color_id ?? item.color ?? null,
    selected_variant_id: item.selected_variant_id ?? item.variant_id ?? null,
    variant: item.variant,
    isAuctionPrice: item.isAuctionPrice,
  });


  const handleCheckout=()=>{
    if (isLoggedIn){
      // Redirect to the checkout page
      dispatch(fetchCartFromServer());
    }
    // Allow checkout for both logged in and guest users
    window.open('/checkout','_blank');
  }

  useEffect(() => {
    function handleClickOutside(event) {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target)) {
        onClose();
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => sidebarRef.current?.querySelector("[data-autofocus]")?.focus(), 60);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      clearTimeout(t);
    };
  }, [isOpen, onClose]);

  // Small add-ons for the order: real accessories in stock, fetched once the first time the cart opens with something in it
  const { add: addExtra } = useAddToCart();
  const [extras, setExtras] = useState(null);
  useEffect(() => {
    if (!isOpen || items.length === 0 || extras !== null) return;
    let alive = true;
    publicFetch("shop/api/catsearch/accessories/?ordering=price&page_size=16")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!alive) return;
        const list = Array.isArray(d?.results) ? d.results : [];
        setExtras(
          list
            .filter((p) => p?.in_stock && p?.product_id)
            .map((p) => ({ id: p.product_id, name: p.name, price: Number(p.price) || 0, image: getCDNImageUrl(p.images?.[0]?.image) || "/placeholder.svg", in_stock: true }))
        );
      })
      .catch(() => alive && setExtras([]));
    return () => {
      alive = false;
    };
  }, [isOpen, items.length, extras]);
  const inCart = new Set(items.map((i) => i.product_id));
  const suggestions = (extras || []).filter((p) => !inCart.has(p.id)).slice(0, 3);

  // Update quantity: calculate new quantity and update both locally and on the server.
  const handleUpdateQuantity = (targetItem, change) => {
    const item = targetItem;
    if (!item) return;
    const newQuantity = Math.max(1, item.quantity + change);
    const identity = buildIdentity(item);
    dispatch(updateQuantity({ ...identity, change }));
    if (isLoggedIn){
    dispatch(updateCartItemOnServer({ ...identity, quantity: newQuantity }));
    }
    else {
          // Otherwise, update the local cart in localStorage
          const localCart = getLocalCart()
          const existingIndex = localCart.findIndex((entry) => (
            entry.product_id === identity.product_id
            && (entry.selected_color_id ?? entry.color ?? null) === (identity.selected_color_id ?? null)
            && (entry.selected_variant_id ?? entry.variant_id ?? null) === (identity.selected_variant_id ?? null)
            && (entry.variant ?? null) === (identity.variant ?? null)
            && Boolean(entry.isAuctionPrice) === Boolean(identity.isAuctionPrice)
          ))
          if (existingIndex !== -1) {
            // Increase quantity if already exists
            localCart[existingIndex].quantity = Math.max(1, localCart[existingIndex].quantity + change)
          }
          setLocalCart(localCart)
        }
  };

  // Remove item: dispatch removal locally and then on the server.
  const handleRemoveItem = (item) => {
    const identity = buildIdentity(item);
    dispatch(removeFromCart(identity));
    if (isLoggedIn){
    dispatch(removeCartItemOnServer(identity));
    }
    else {
        const localCart = getLocalCart();
        const index = localCart.findIndex((entry) => (
          entry.product_id === identity.product_id
          && (entry.selected_color_id ?? entry.color ?? null) === (identity.selected_color_id ?? null)
          && (entry.selected_variant_id ?? entry.variant_id ?? null) === (identity.selected_variant_id ?? null)
          && (entry.variant ?? null) === (identity.variant ?? null)
          && Boolean(entry.isAuctionPrice) === Boolean(identity.isAuctionPrice)
        ));
        if (index !== -1) {
            localCart.splice(index, 1);
            setLocalCart(localCart);
        }
    }
  };

  const fmt = (n) => Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 2 });
  const count = items.reduce((n, item) => n + (Number(item.quantity) || 0), 0);
  const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2";
  const keyOf = (item, idx) =>
    item.id ?? `${item.product_id}-${item.selected_color_id ?? item.color ?? 'nc'}-${item.selected_variant_id ?? item.variant_id ?? item.variant ?? 'nv'}-${idx}`;

  return (
    <>
      <Toaster position="top-center" reverseOrder={false}/>

      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cx(
          "fixed inset-0 z-[45] bg-[oklch(17.5%_0.01_255/0.36)]",
          "transition-opacity [transition-duration:240ms] ease-nav motion-reduce:transition-none",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
      />

      <aside
        ref={sidebarRef}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        aria-hidden={!isOpen}
        inert={!isOpen ? true : undefined}
        className={cx(
          fontVars,
          "fixed top-0 right-0 z-50 h-[100dvh] w-[440px] max-w-full flex flex-col font-albert text-dt-ink",
          "bg-dt-paper rounded-l-[28px] shadow-[-24px_0_64px_-24px_oklch(17.5%_0.01_255/0.35)] max-[480px]:rounded-none",
          "transition-transform [transition-duration:320ms] ease-nav motion-reduce:transition-none",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 pt-6 pb-5">
          <div>
            <h2 className="m-0 !font-heading font-normal text-dt-index leading-none tracking-[-0.02em]">Your cart</h2>
            <p className="m-0 mt-2 text-dt-sm text-dt-muted tabular-nums">
              {count} {count === 1 ? "item" : "items"}
            </p>
          </div>
          <button
            type="button"
            data-autofocus
            onClick={onClose}
            aria-label="Close Cart Sidebar"
            className={cx("inline-grid place-items-center w-11 h-11 rounded-full bg-dt-white ring-1 ring-dt-rule hover:bg-dt-black hover:text-dt-onblack hover:ring-dt-black transition-colors duration-200", focus)}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6 pb-16">
              <span className="inline-grid place-items-center w-20 h-20 rounded-full bg-dt-white ring-1 ring-dt-rule text-dt-muted">
                <ShoppingBag size={30} aria-hidden="true" />
              </span>
              <p className="mt-6 mb-0 !font-heading text-dt-title tracking-[-0.02em]">Your cart is empty</p>
              <p className="mt-2 mb-8 max-w-[28ch] text-dt-sm text-dt-ink2">Find something you like and it will wait for you here.</p>
              <Link href="/store" onClick={onClose} className={btn}>
                Browse the store
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <ul className="m-0 p-0 list-none flex flex-col gap-2.5 pb-4">
              {items.map((item, idx) => {
                const option = item.variant || [item.color_name || item.selected_color_name, item.variant_name || item.selected_variant_name].filter(Boolean).join(' / ');
                const lineTotal = (Number(item.price) || 0) * (Number(item.quantity) || 0);
                return (
                  <li key={keyOf(item, idx)} className="flex gap-4 p-3 rounded-[20px] bg-dt-white ring-1 ring-[oklch(17.5%_0.01_255/0.06)]">
                    <Link
                      href={`/product/${item.product_id}`}
                      onClick={onClose}
                      tabIndex={-1}
                      aria-hidden="true"
                      className="relative flex-none w-24 h-24 rounded-2xl overflow-hidden bg-dt-paper2"
                    >
                      <Image
                        src={getCDNImageUrl(item.image) || "/placeholder.svg"}
                        alt=""
                        fill
                        className="object-contain p-2 mix-blend-multiply"
                        sizes="96px"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col">
                      <div className="flex items-start gap-2">
                        <Link
                          href={`/product/${item.product_id}`}
                          onClick={onClose}
                          className={cx("flex-1 min-w-0 text-dt-sm font-medium leading-[1.4] line-clamp-2 rounded-sm hover:underline underline-offset-[0.2em]", focus)}
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item)}
                          aria-label={`Remove ${item.name} from cart`}
                          className={cx("flex-none -mt-1 -mr-1 inline-grid place-items-center w-9 h-9 rounded-full text-dt-muted hover:text-dt-ink hover:bg-dt-paper2 transition-colors duration-200", focus)}
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                      {option && <p className="m-0 mt-1 text-dt-xs text-dt-muted truncate">{option}</p>}

                      <div className="mt-auto pt-3 flex items-center justify-between gap-3">
                        <div className="flex items-center h-9 rounded-full bg-dt-paper ring-1 ring-dt-rule">
                          <button
                            type="button"
                            onClick={() => handleUpdateQuantity(item, -1)}
                            disabled={item.quantity <= 1}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className={cx("inline-grid place-items-center w-9 h-full rounded-l-full hover:bg-dt-paper2 disabled:text-dt-rule disabled:hover:bg-transparent", focus)}
                          >
                            <Minus size={14} aria-hidden="true" />
                          </button>
                          <span className="w-7 text-center text-dt-sm font-semibold tabular-nums" aria-live="polite">
                            <span className="sr-only">Quantity </span>{item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleUpdateQuantity(item, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className={cx("inline-grid place-items-center w-9 h-full rounded-r-full hover:bg-dt-paper2", focus)}
                          >
                            <Plus size={14} aria-hidden="true" />
                          </button>
                        </div>
                        <p className="m-0 text-right leading-tight">
                          <span className="block text-dt-md font-semibold tabular-nums whitespace-nowrap">Rs {fmt(lineTotal)}</span>
                          {item.quantity > 1 && (
                            <span className="block text-dt-xs text-dt-muted tabular-nums whitespace-nowrap">Rs {fmt(item.price)} each</span>
                          )}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {items.length > 0 && suggestions.length > 0 && (
            <section aria-labelledby="cart-extras-h" className="pt-2 pb-5">
              <h3 id="cart-extras-h" className="m-0 mb-3 px-2 text-dt-xs font-semibold uppercase tracking-[0.12em] text-dt-muted">Add to your order</h3>
              <ul className="m-0 p-0 list-none flex flex-col gap-2">
                {suggestions.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 p-2 pr-3 rounded-2xl bg-[oklch(99.6%_0.002_250/0.6)] ring-1 ring-[oklch(17.5%_0.01_255/0.05)]">
                    <span className="relative flex-none w-12 h-12 rounded-xl bg-dt-paper2 overflow-hidden">
                      <Image src={p.image} alt="" fill sizes="48px" className="object-contain p-1 mix-blend-multiply" />
                    </span>
                    <span className="flex-1 min-w-0">
                      <Link href={`/product/${p.id}`} onClick={onClose} className={cx("block text-dt-xs leading-[1.35] line-clamp-2 hover:underline underline-offset-[0.2em] rounded-sm", focus)}>{p.name}</Link>
                      <span className="block mt-0.5 text-dt-sm font-semibold tabular-nums">Rs {fmt(p.price)}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => addExtra(p, { open: false })}
                      aria-label={`Add ${p.name} to cart`}
                      className={cx("flex-none inline-flex items-center gap-1 h-9 px-3.5 rounded-full bg-dt-black text-dt-onblack text-dt-xs font-semibold hover:bg-dt-orange hover:text-dt-ink transition-colors duration-200", focus)}
                    >
                      <Plus size={14} aria-hidden="true" />
                      Add
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Summary */}
        {items.length > 0 && (
          <div className="px-6 pt-5 pb-[max(24px,env(safe-area-inset-bottom))] bg-dt-white rounded-t-[28px] shadow-[0_-16px_40px_-28px_oklch(17.5%_0.01_255/0.4)] max-[480px]:px-5">
            <dl className="m-0 flex flex-col gap-2 text-dt-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-dt-ink2">Subtotal</dt>
                <dd className="m-0 font-medium tabular-nums">Rs {fmt(subtotal)}</dd>
              </div>
              {bundleQuote.bundles.map((b) => (
                <div key={b.slug} className="flex justify-between gap-4">
                  <dt className="text-dt-ink2">{b.name}{b.sets > 1 ? ` × ${b.sets}` : ""} saving</dt>
                  <dd className="m-0 font-semibold tabular-nums">−Rs {fmt(b.saving)}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4">
                <dt className="text-dt-ink2">Shipping</dt>
                <dd className="m-0 text-dt-muted">Calculated at checkout</dd>
              </div>
              <div className="flex justify-between items-baseline gap-4 mt-2 pt-4 border-t border-dt-rule">
                <dt className="text-dt-md font-semibold text-dt-ink">Total</dt>
                <dd className="m-0 font-albert font-light text-dt-index leading-none tracking-[-0.02em] tabular-nums">Rs {fmt(total)}</dd>
              </div>
            </dl>

            <button type="button" onClick={() => handleCheckout()} className={cx(btn, "w-full mt-5 !min-h-14 !text-base")}>
              <LockKeyhole size={17} aria-hidden="true" />
              Checkout
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className={cx("w-full mt-2 min-h-11 inline-flex items-center justify-center rounded-full text-dt-sm font-medium text-dt-ink2 hover:text-dt-ink hover:bg-dt-paper transition-colors duration-200", focus)}
            >
              Continue shopping
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
