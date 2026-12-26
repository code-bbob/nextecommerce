"use client";
import { useState, useEffect, memo } from "react";
import Image from "next/image";
import { useSelector, useDispatch } from "react-redux";
import { ChevronDown, Tag, Check } from "lucide-react";
import fetchResult from "@/utils/fetchResult";
import {
  updatePaymentAmount,
  updateSubtotal,
  updateDiscount,
  updateBundleDiscount,
  updateCouponCode,
} from "@/redux/checkoutSlice";
import useBundleSaving from "@/hooks/useBundleSaving";
import { getCDNImageUrl } from "@/utils/imageUtils";
import { cx } from "@/components/home/tw";

const fmt = (n) => Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 2 });
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2";

const CouponInput = memo(function CouponInput({ subtotal, shippingCost, onApplyCoupon, dispatch }) {
  const [couponCode, setCouponCode] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [couponOk, setCouponOk] = useState(false);

  const applyCoupon = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!couponCode.trim()) return;
    try {
      const res = await fetchResult(`cart/api/coupon/?code=${encodeURIComponent(couponCode.trim())}`);
      const data = await res.json();
      if (res.ok && data.status === "Success") {
        let discountValue = 0;
        if (data.amount) {
          discountValue = data.amount;
        } else if (data.percentage) {
          discountValue = ((subtotal + shippingCost) * data.percentage) / 100;
        }
        onApplyCoupon(discountValue);
        dispatch(updateCouponCode(couponCode.trim()));
        setCouponOk(true);
        setCouponMessage("Coupon applied");
      } else {
        const errorMsg = data.message || data.detail || "Coupon is not valid.";
        setCouponOk(false);
        setCouponMessage(errorMsg);
        onApplyCoupon(0);
        dispatch(updateCouponCode(null));
      }
    } catch (error) {
      setCouponOk(false);
      setCouponMessage("Something went wrong. Please try again.");
      onApplyCoupon(0);
      dispatch(updateCouponCode(null));
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      applyCoupon(e);
    }
  };

  return (
    <div>
      <label htmlFor="coupon" className="sr-only">Coupon code</label>
      <div className="flex gap-2">
        <div className="relative flex-1 min-w-0">
          <Tag size={16} aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-dt-muted pointer-events-none" />
          <input
            type="text"
            id="coupon"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Coupon code"
            autoComplete="off"
            className="h-11 w-full pl-10 pr-4 rounded-full bg-dt-paper border-0 ring-1 ring-dt-rule text-dt-sm text-dt-ink placeholder:text-dt-muted focus:outline-none focus:ring-2 focus:ring-dt-ink focus:bg-dt-white"
          />
        </div>
        <button
          type="button"
          onClick={applyCoupon}
          disabled={!couponCode.trim()}
          className={cx("h-11 px-5 inline-flex items-center justify-center rounded-full bg-dt-black text-dt-onblack text-dt-sm font-semibold hover:bg-dt-orange hover:text-dt-ink disabled:bg-dt-paper2 disabled:text-dt-muted transition-colors duration-200", focus)}
        >
          Apply
        </button>
      </div>
      {couponMessage && (
        <p role="status" className={cx("m-0 mt-2 inline-flex items-center gap-1.5 text-dt-xs font-medium", couponOk ? "text-dt-ink" : "text-[oklch(50%_0.2_27)]")}>
          {couponOk && <Check size={14} aria-hidden="true" />}
          {couponMessage}
        </p>
      )}
    </div>
  );
});

export function OrderSummary() {
  const dispatch = useDispatch();
  const { subtotal: reduxSubtotal, discount: reduxDiscount, shippingCost } = useSelector(
    (state) => state.checkout
  );

  const storedItems = useSelector((state) => state.cart.items);
  // The cart lives in the browser, so render it only after hydration (the server can't see it)
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const cartItems = hydrated ? storedItems : [];

  // Compute subtotal based on cart items.
  const computedSubtotal = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  // Bundle savings, as the server will give them for this cart
  const bundleQuote = useBundleSaving(cartItems);
  const bundleSaving = bundleQuote.saving || 0;

  // Compute total amount.
  const total = Math.max(0, computedSubtotal + shippingCost - reduxDiscount - bundleSaving);

  // Update Redux subtotal and payment amount when cart items change.
  useEffect(() => {
    if (!hydrated) return;
    dispatch(updateSubtotal(computedSubtotal));
    dispatch(updateBundleDiscount(bundleSaving));
    dispatch(updatePaymentAmount(total));
  }, [hydrated, computedSubtotal, bundleSaving, total, dispatch]);

  const [isExpanded, setIsExpanded] = useState(false);
  const count = cartItems.reduce((n, item) => n + (Number(item.quantity) || 0), 0);

  const items = (
    <ul className="m-0 p-0 list-none flex flex-col gap-4">
      {cartItems.map((item, idx) => (
        <li key={`${item.product_id}-${item.selected_color_id ?? ""}-${item.selected_variant_id ?? ""}-${item.variant ?? ""}-${idx}`} className="flex items-center gap-4">
          <div className="relative flex-none w-16 h-16 rounded-2xl bg-dt-paper2">
            <Image
              src={getCDNImageUrl(item.image) || "/placeholder.svg"}
              alt=""
              fill
              className="object-contain p-1.5 mix-blend-multiply rounded-2xl"
              sizes="64px"
            />
            <span className="absolute -right-1.5 -top-1.5 inline-grid place-items-center min-w-[22px] h-[22px] px-1 rounded-full bg-dt-black text-dt-onblack text-[11px] font-bold tabular-nums">
              <span className="sr-only">Quantity </span>{item.quantity}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="m-0 text-dt-sm font-medium leading-[1.4] line-clamp-2">{item.name}</p>
            {item.variant && <p className="m-0 mt-0.5 text-dt-xs text-dt-muted truncate">{item.variant}</p>}
          </div>
          <p className="m-0 text-dt-sm font-semibold tabular-nums whitespace-nowrap">Rs {fmt(item.price * item.quantity)}</p>
        </li>
      ))}
    </ul>
  );

  const totals = (
    <dl className="m-0 flex flex-col gap-2.5 text-dt-sm">
      <div className="flex justify-between gap-4">
        <dt className="text-dt-ink2">Subtotal</dt>
        <dd className="m-0 tabular-nums">Rs {fmt(computedSubtotal)}</dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-dt-ink2">Shipping</dt>
        <dd className="m-0 tabular-nums">{shippingCost ? `Rs ${fmt(shippingCost)}` : "Next step"}</dd>
      </div>
      {bundleQuote.bundles.map((b) => (
        <div key={b.slug} className="flex justify-between gap-4">
          <dt className="text-dt-ink2">{b.name}{b.sets > 1 ? ` × ${b.sets}` : ""} saving</dt>
          <dd className="m-0 font-semibold tabular-nums">−Rs {fmt(b.saving)}</dd>
        </div>
      ))}
      {reduxDiscount > 0 && (
        <div className="flex justify-between gap-4">
          <dt className="text-dt-ink2">Discount</dt>
          <dd className="m-0 font-semibold tabular-nums">−Rs {fmt(reduxDiscount)}</dd>
        </div>
      )}
      <div className="flex justify-between items-baseline gap-4 mt-2 pt-4 border-t border-dt-rule">
        <dt className="text-dt-md font-semibold text-dt-ink">Total</dt>
        <dd className="m-0 font-light text-dt-index leading-none tracking-[-0.02em] tabular-nums">Rs {fmt(total)}</dd>
      </div>
    </dl>
  );

  const coupon = (
    <CouponInput
      subtotal={reduxSubtotal}
      shippingCost={shippingCost}
      onApplyCoupon={(discountValue) => dispatch(updateDiscount(discountValue))}
      dispatch={dispatch}
    />
  );

  return (
    <div className="rounded-3xl bg-dt-white ring-1 ring-[oklch(17.5%_0.01_255/0.06)] shadow-dt-soft max-[640px]:rounded-[20px]">
      {/* Phones and tablets: a header that opens the full summary */}
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
        aria-controls="order-summary-body"
        className={cx("hidden max-[1024px]:!flex w-full items-center justify-between gap-4 px-5 py-4 rounded-[20px]", focus)}
      >
        <span className="flex items-center gap-2 min-w-0 text-dt-sm font-semibold whitespace-nowrap">
          {isExpanded ? "Hide" : "Show"} order
          <span className="font-normal text-dt-muted tabular-nums">· {count} {count === 1 ? "item" : "items"}</span>
          <ChevronDown size={16} aria-hidden="true" className={cx("flex-none transition-transform duration-200", isExpanded && "rotate-180")} />
        </span>
        <span className="flex-none text-dt-md font-semibold tabular-nums whitespace-nowrap">Rs {fmt(total)}</span>
      </button>

      <div
        id="order-summary-body"
        className={cx("p-7 flex flex-col gap-6 max-[1024px]:px-5 max-[1024px]:pt-1 max-[1024px]:pb-5", !isExpanded && "max-[1024px]:!hidden")}
      >
        <div className="flex items-baseline justify-between gap-4 max-[1024px]:hidden">
          <h2 className="m-0 !font-heading font-normal text-dt-title tracking-[-0.02em]">Your order</h2>
          <span className="text-dt-sm text-dt-muted tabular-nums">{count} {count === 1 ? "item" : "items"}</span>
        </div>
        <div className="max-h-[42vh] overflow-y-auto overscroll-contain -mr-2 pr-2 pt-1.5 max-[1024px]:max-h-none">{items}</div>
        <div className="pt-6 border-t border-dt-rule">{coupon}</div>
        {totals}
      </div>
    </div>
  );
}
