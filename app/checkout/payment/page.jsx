"use client";
import { ChevronLeft, Banknote, AlertCircle, LockKeyhole, X, CircleCheck, PackageSearch, ArrowRight } from "lucide-react";
import Image from "next/image";
import { getCDNImageUrl } from "@/utils/imageUtils";
import Link from "next/link";
import { useSelector, useDispatch } from "react-redux";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import fetchResult from "@/utils/fetchResult";
import { fetchCartFromServer, clearCart, setCart } from "@/redux/cartSlice";
import { resetCheckout, updateShippingCost } from "@/redux/checkoutSlice";
import { zoneFor } from "@/lib/delivery";
import { track, gaItem } from "@/lib/analytics";
import CheckoutShell, { Panel, ReviewRow, focus } from "@/components/checkout/CheckoutShell";
import { cx, btn, btnDark, btnQuiet } from "@/components/home/tw";
import toast from "react-hot-toast";
import { clearLocalCart, setLocalCart } from "@/utils/localCart";
import { rememberOrder } from "@/utils/trackingApi";

// Validation schema for required fields
const validateCheckoutData = (data) => {
  const errors = [];

  if (!data.email || !data.email.trim()) {
    errors.push("Email is required");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push("Please enter a valid email");
  }

  if (!data.phone || !data.phone.trim()) {
    errors.push("Phone number is required");
  }

  if (!data.shippingAddress.firstName || !data.shippingAddress.firstName.trim()) {
    errors.push("First name is required");
  }

  if (!data.shippingAddress.lastName || !data.shippingAddress.lastName.trim()) {
    errors.push("Last name is required");
  }

  if (!data.shippingAddress.address || !data.shippingAddress.address.trim()) {
    errors.push("Shipping address is required");
  }

  if (!data.shippingAddress.city || !data.shippingAddress.city.trim()) {
    errors.push("City is required");
  }

  if (!data.shippingMethod || !data.shippingMethod.trim()) {
    errors.push("Shipping method is required");
  }

  if (!data.cartItems || data.cartItems.length === 0) {
    errors.push("Cart is empty");
  }

  return errors;
};

export default function PaymentPage() {
  const dispatch = useDispatch();
  const router = useRouter();
  const checkout = useSelector((state) => state.checkout);
  const cartItems = useSelector((state) => state.cart.items);
  const isLoggedIn = useSelector((state) => state.access?.isAuthenticated);

  const { subtotal, shippingCost, discount, bundleDiscount = 0, email, shippingAddress, shippingMethod, phone, couponCode } = checkout;
  const total = Math.max(0, subtotal + shippingCost - discount - bundleDiscount);

  // Keep the charge in step with the address if it changed after the delivery step
  const zoneCost = zoneFor(shippingAddress.city, shippingAddress.municipality).cost;
  useEffect(() => {
    if (shippingMethod && shippingCost !== zoneCost) dispatch(updateShippingCost(zoneCost));
  }, [shippingMethod, shippingCost, zoneCost, dispatch]);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState([]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [auctionErrors, setAuctionErrors] = useState([]);
  // Set the moment the order is accepted, so the page shows the confirmation instead of the form
  const [placed, setPlaced] = useState(null);

  useEffect(() => {
    // Once an order is placed the checkout details are cleared on purpose; don't bounce back to step 1
    if (placed) return;
    if (!email || !shippingAddress.address) {
      router.replace("/checkout");
    }
  }, [placed, email, shippingAddress.address, router]);

  // Validate form data on component load and when checkout data changes
  useEffect(() => {
    const errors = validateCheckoutData({
      email,
      phone,
      shippingAddress,
      shippingMethod,
      cartItems,
    });
    setValidationErrors(errors);
  }, [email, phone, shippingAddress, shippingMethod, cartItems]);

  const handleCODPayment = async () => {
    try {
      setLoading(true);
      setAuctionErrors([]); // Reset auction errors
      
      // Prepare items data from cart items - aggregate by product + price + selected attributes
      const itemsMap = new Map();
      cartItems.forEach((item) => {
        const key = `${item.product_id}|${item.price}|${item.selected_color_id ?? item.color ?? ''}|${item.selected_variant_id ?? item.variant_id ?? ''}|${item.variant ?? ''}`;
        if (itemsMap.has(key)) {
          // Merge quantities only for exact same selection
          const existing = itemsMap.get(key);
          existing.quantity += item.quantity;
        } else {
          itemsMap.set(key, {
            product_id: item.product_id,
            quantity: item.quantity,
            price: item.price,
            selected_color_id: item.selected_color_id ?? item.color ?? null,
            selected_variant_id: item.selected_variant_id ?? item.variant_id ?? null,
            variant: item.variant ?? null,
            isAuctionPrice: Boolean(item.isAuctionPrice),
          });
        }
      });
      
      const items = Array.from(itemsMap.values());

      // Prepare checkout payload with order and delivery info
      const checkoutPayload = {
        items,
        phone_number: phone,
        first_name: shippingAddress.firstName,
        last_name: shippingAddress.lastName,
        email: email,
        shipping_address: shippingAddress.address,
        city: shippingAddress.city,
        municipality: shippingAddress.municipality,
        shipping_method: shippingMethod,
        payment_method: "COD",
        subtotal: subtotal,
        shipping_cost: shippingCost,
        discount: discount,
        coupon_code: couponCode,
        payment_amount: total,
      };

      // Single API call to create order and delivery in one request
      const res = await fetchResult(`cart/api/checkout/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(checkoutPayload),
      });

      if (!res.ok) {
        const errorData = await res.json();

        // Prices moved since these were added (or an auction price no longer holds): show the current ones
        if (res.status === 409 && errorData?.price_changed) {
          const repriced = withServerPrices(cartItems, errorData.items || []);
          if (isLoggedIn) {
            await dispatch(fetchCartFromServer());
          } else {
            dispatch(setCart(repriced));
            setLocalCart(repriced);
          }
          toast.error(errorData.detail, { duration: 6000 });
          return;
        }
        
        // Check for auction-specific errors
        if (errorData?.auction_errors && errorData.auction_errors.length > 0) {
          setAuctionErrors(errorData.auction_errors);
          toast.error('Some auction items are no longer available');
          return;
        }
        
        const couponError = errorData?.coupon_error;
        if (couponError) {
          throw new Error(`Coupon Error: ${couponError}. Please reload and try again.`);
        }
        throw new Error(errorData?.detail || errorData?.message || "Failed to place order");
      }

      // Show the confirmation straight away, from a copy taken before the cart and checkout are cleared
      const order = await res.json().catch(() => null);
      if (order?.id) rememberOrder({ id: order.id, headline: "Order placed", state: "active" });
      if (order?.id) {
        const d = order.delivery || {};
        track("purchase", {
          transaction_id: order.id,
          currency: "NPR",
          value: (d.payment_amount ?? total) - (d.shipping_cost ?? shippingCost),
          shipping: d.shipping_cost ?? shippingCost,
          coupon: couponCode || undefined,
          items: cartItems.map((i) => gaItem(i)),
        });
      }
      setPlaced({
        id: order?.id ?? null,
        total: order?.delivery?.payment_amount ?? total,
        email,
        phone,
        name: [shippingAddress.firstName, shippingAddress.lastName].filter(Boolean).join(" "),
        address: [shippingAddress.address, shippingAddress.apartment, shippingAddress.city].filter(Boolean).join(", "),
        items: cartItems.map((i) => ({ name: i.name, image: i.image, quantity: i.quantity, price: i.price, variant: i.variant })),
      });
      setLoading(false);
      window.scrollTo({ top: 0 });

      // Clear cart for both logged-in and guest users
      if (isLoggedIn) {
        await dispatch(fetchCartFromServer());
      } else {
        dispatch(clearCart());
        clearLocalCart();
      }

      // Reset checkout form
      await dispatch(resetCheckout());
      toast.success("Order placed");
    } catch (err) {
      console.error("Order creation failed:", err);
      toast.error(err.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate form data first
    const errors = validateCheckoutData({
      email,
      phone,
      shippingAddress,
      shippingMethod,
      cartItems,
    });

    if (errors.length > 0) {
      setValidationErrors(errors);
      toast.error(`Please fix ${errors.length} validation error(s)`);
      return;
    }

    // Show confirmation dialog
    setShowConfirmation(true);
  };

  const fmt = (n) => Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 2 });
  const name = [shippingAddress.firstName, shippingAddress.lastName].filter(Boolean).join(" ");
  const shipTo = [shippingAddress.address, shippingAddress.apartment, shippingAddress.city].filter(Boolean).join(", ");
  const methodLabel = `${shippingMethod ? shippingMethod.charAt(0).toUpperCase() + shippingMethod.slice(1) : "Standard"} delivery · Rs ${fmt(shippingCost)}`;

  if (placed) {
    const count = placed.items.reduce((n, i) => n + (Number(i.quantity) || 0), 0);
    return (
      <CheckoutShell step={4} summary={false}>
        <div className="flex flex-col gap-4">
          <Panel className="text-center flex flex-col items-center !py-12 max-[640px]:!py-10">
            <span className="inline-grid place-items-center w-16 h-16 rounded-full bg-dt-orange text-dt-ink">
              <CircleCheck size={32} aria-hidden="true" />
            </span>
            <h1 className="m-0 mt-6 !font-heading font-normal text-dt-section leading-[1.08] tracking-[-0.022em]" role="status">
              Thank you{placed.name ? `, ${shippingAddress.firstName || placed.name.split(" ")[0]}` : ""}. Your order is placed.
            </h1>
            <p className="m-0 mt-4 max-w-[46ch] text-dt-md text-dt-ink2">
              We'll deliver it to {placed.address || "your address"}. You'll pay Rs {fmt(placed.total)} in cash when it's delivered.
            </p>
            {placed.id && (
              <p className="m-0 mt-6 px-4 py-2 rounded-full bg-dt-paper text-dt-sm text-dt-ink2 [overflow-wrap:anywhere]">
                Order number <span className="font-semibold text-dt-ink tabular-nums">{String(placed.id).slice(0, 8).toUpperCase()}</span>
              </p>
            )}
            <div className="mt-8 flex gap-3 flex-wrap justify-center max-[640px]:flex-col max-[640px]:w-full">
              {placed.id && (
                <Link href={`/tracking/${placed.id}`} className={cx(btnDark, "!min-h-14 !px-7 !text-base")}>
                  <PackageSearch size={18} aria-hidden="true" />
                  Track your order
                </Link>
              )}
              <Link href="/store" className={cx(btn, "!min-h-14 !px-7 !text-base")}>
                Continue shopping
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </Panel>

          <Panel title={`What you ordered · ${count} ${count === 1 ? "item" : "items"}`}>
            <ul className="m-0 p-0 list-none flex flex-col gap-4">
              {placed.items.map((i, idx) => (
                <li key={idx} className="flex items-center gap-4">
                  <span className="relative flex-none w-16 h-16 rounded-2xl bg-dt-paper2 overflow-hidden">
                    <Image src={getCDNImageUrl(i.image) || "/placeholder.svg"} alt="" fill sizes="64px" className="object-contain p-1.5 mix-blend-multiply" />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-dt-sm font-medium leading-[1.4] line-clamp-2">{i.name}</span>
                    <span className="block mt-0.5 text-dt-xs text-dt-muted">{[i.variant, `Qty ${i.quantity}`].filter(Boolean).join(" · ")}</span>
                  </span>
                  <span className="text-dt-sm font-semibold tabular-nums whitespace-nowrap">Rs {fmt(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-5 border-t border-dt-rule flex items-baseline justify-between gap-4">
              <span className="font-semibold">To pay on delivery</span>
              <span className="font-light text-dt-index leading-none tabular-nums">Rs {fmt(placed.total)}</span>
            </div>
          </Panel>
        </div>
      </CheckoutShell>
    );
  }

  if (loading) {
    return (
      <CheckoutShell step={3}>
        <Panel className="flex flex-col items-center text-center !py-20">
          <span className="w-12 h-12 rounded-full border-4 border-dt-paper2 border-t-dt-orange animate-spin motion-reduce:animate-none" aria-hidden="true" />
          <p className="mt-6 mb-0 text-dt-lg font-semibold" role="status">Placing your order…</p>
          <p className="mt-1 mb-0 text-dt-sm text-dt-ink2">Please keep this page open.</p>
        </Panel>
      </CheckoutShell>
    );
  }

  return (
    <CheckoutShell step={3} title="Review and pay">
      <div className="flex flex-col gap-4">
        {validationErrors.length > 0 && (
          <div role="alert" className="flex gap-3 p-5 rounded-2xl bg-[oklch(97%_0.02_27)] ring-1 ring-[oklch(85%_0.08_27)]">
            <AlertCircle size={20} aria-hidden="true" className="flex-none mt-0.5 text-[oklch(50%_0.2_27)]" />
            <div className="min-w-0">
              <p className="m-0 font-semibold text-[oklch(40%_0.16_27)]">A few details need fixing first</p>
              <ul className="m-0 mt-2 pl-4 list-disc text-dt-sm text-[oklch(40%_0.16_27)] flex flex-col gap-1">
                {validationErrors.map((error, idx) => (
                  <li key={idx}>{error}</li>
                ))}
              </ul>
              <p className="m-0 mt-2 text-dt-xs text-[oklch(45%_0.12_27)]">Use "Change" below to update them.</p>
            </div>
          </div>
        )}

        {auctionErrors.length > 0 && (
          <div role="alert" className="flex gap-3 p-5 rounded-2xl bg-[oklch(97.5%_0.03_80)] ring-1 ring-[oklch(85%_0.09_80)]">
            <AlertCircle size={20} aria-hidden="true" className="flex-none mt-0.5 text-[oklch(55%_0.13_70)]" />
            <div className="min-w-0 flex-1">
              <p className="m-0 font-semibold text-[oklch(40%_0.1_70)]">Some auction items are no longer available</p>
              <ul className="m-0 mt-3 p-0 list-none flex flex-col gap-2">
                {auctionErrors.map((error, idx) => (
                  <li key={idx} className="p-3 rounded-xl bg-dt-white text-dt-sm">
                    <span className="block font-semibold">{error.product_name}</span>
                    <span className="block text-dt-ink2">{error.message}</span>
                  </li>
                ))}
              </ul>
              <p className="m-0 mt-3 text-dt-xs text-[oklch(40%_0.1_70)]">Remove them from your cart and try again.</p>
            </div>
          </div>
        )}

        <Panel>
          <ReviewRow label="Contact" value={[email, phone].filter(Boolean).join(" · ")} href="/checkout" />
          <ReviewRow label="Deliver to" value={[name, shipTo].filter(Boolean).join(", ")} href="/checkout" />
          <ReviewRow label="Method" value={methodLabel} href="/checkout/shipping" />
        </Panel>

        <Panel title="Payment">
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <label className="flex items-center gap-4 p-5 rounded-2xl cursor-pointer bg-dt-paper ring-2 ring-dt-ink has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-dt-focus has-[:focus-visible]:outline-offset-2">
              <input
                type="radio"
                name="payment"
                value="cod"
                checked={paymentMethod === "cod"}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="sr-only"
                disabled={loading}
              />
              <span aria-hidden="true" className="inline-grid place-items-center w-5 h-5 rounded-full ring-2 ring-dt-ink flex-none">
                <span className="w-2.5 h-2.5 rounded-full bg-dt-ink" />
              </span>
              <Banknote size={24} aria-hidden="true" className="flex-none text-dt-ink2" />
              <span className="flex-1 min-w-0">
                <span className="block font-semibold">Cash on delivery</span>
                <span className="block mt-0.5 text-dt-sm text-dt-ink2">Pay when your order arrives</span>
              </span>
            </label>

            {paymentMethod === "cod" && (
              <div className="flex flex-col gap-4">
                <div className="flex items-baseline justify-between gap-4 pt-2">
                  <span className="text-dt-md font-semibold">To pay on delivery</span>
                  <span className="font-light text-dt-figure leading-none tracking-[-0.03em] tabular-nums">Rs {fmt(total)}</span>
                </div>
                <button
                  type="submit"
                  disabled={loading || validationErrors.length > 0}
                  className={cx(btn, "w-full !min-h-14 !text-base disabled:!bg-dt-paper2 disabled:!text-dt-muted disabled:!shadow-none disabled:cursor-not-allowed")}
                >
                  <LockKeyhole size={18} aria-hidden="true" />
                  {loading ? "Processing…" : "Place order"}
                </button>
                {validationErrors.length > 0 && (
                  <p className="m-0 text-center text-dt-xs text-[oklch(50%_0.2_27)]">Fix the details above to place your order.</p>
                )}
              </div>
            )}
          </form>
        </Panel>

        <div className="mt-2">
          <Link
            href="/checkout/shipping"
            className={cx("inline-flex items-center gap-1.5 min-h-11 text-dt-sm font-medium text-dt-ink2 hover:text-dt-ink rounded-full", focus, loading && "opacity-50 pointer-events-none")}
          >
            <ChevronLeft size={16} aria-hidden="true" />
            Back to shipping
          </Link>
        </div>
      </div>

      {/* Order confirmation */}
      {showConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[oklch(17.5%_0.01_255/0.4)]" onClick={() => setShowConfirmation(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-h"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.key === "Escape" && setShowConfirmation(false)}
            className="relative w-full max-w-[440px] p-8 rounded-3xl bg-dt-white shadow-dt-nav max-[640px]:p-6"
          >
            <button
              type="button"
              onClick={() => setShowConfirmation(false)}
              aria-label="Close"
              className={cx("absolute top-4 right-4 inline-grid place-items-center w-10 h-10 rounded-full hover:bg-dt-paper2", focus)}
            >
              <X size={18} aria-hidden="true" />
            </button>
            <h2 id="confirm-h" className="m-0 !font-heading font-normal text-dt-title tracking-[-0.02em]">Place this order?</h2>
            <p className="m-0 mt-2 text-dt-sm text-dt-ink2">You'll pay in cash when it's delivered.</p>

            <dl className="m-0 mt-6 flex flex-col gap-2.5 text-dt-sm">
              <div className="flex justify-between gap-4"><dt className="text-dt-ink2">Subtotal</dt><dd className="m-0 tabular-nums">Rs {fmt(subtotal)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-dt-ink2">Delivery</dt><dd className="m-0 tabular-nums">Rs {fmt(shippingCost)}</dd></div>
              {bundleDiscount > 0 && (
                <div className="flex justify-between gap-4"><dt className="text-dt-ink2">Bundle saving</dt><dd className="m-0 font-semibold tabular-nums">−Rs {fmt(bundleDiscount)}</dd></div>
              )}
              {discount > 0 && (
                <div className="flex justify-between gap-4"><dt className="text-dt-ink2">Discount</dt><dd className="m-0 font-semibold tabular-nums">−Rs {fmt(discount)}</dd></div>
              )}
              <div className="flex justify-between items-baseline gap-4 mt-1 pt-3 border-t border-dt-rule">
                <dt className="font-semibold">Total to pay</dt>
                <dd className="m-0 text-dt-index font-light leading-none tabular-nums">Rs {fmt(total)}</dd>
              </div>
            </dl>

            <div className="mt-5 p-4 rounded-2xl bg-dt-paper text-dt-sm text-dt-ink2 flex flex-col gap-1 [overflow-wrap:anywhere]">
              <p className="m-0"><span className="font-semibold text-dt-ink">To:</span> {[name, shipTo].filter(Boolean).join(", ")}</p>
              <p className="m-0"><span className="font-semibold text-dt-ink">Contact:</span> {[email, phone].filter(Boolean).join(" · ")}</p>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <button
                type="button"
                autoFocus
                onClick={async () => {
                  setShowConfirmation(false);
                  await handleCODPayment();
                }}
                disabled={loading}
                className={cx(btn, "w-full !min-h-14 !text-base")}
              >
                {loading ? "Processing…" : "Confirm and place order"}
              </button>
              <button type="button" onClick={() => setShowConfirmation(false)} disabled={loading} className={cx(btnQuiet, "w-full")}>
                Go back
              </button>
            </div>
          </div>
        </div>
      )}
    </CheckoutShell>
  );
}

// Cart lines rebuilt from the server's pricing, keeping each line's name and image
function withServerPrices(cartItems, lines) {
  const key = (i) =>
    [i.product_id, i.selected_color_id ?? i.color ?? "", i.selected_variant_id ?? i.variant_id ?? ""].map(String).join("|");
  return lines.map((line) => {
    const template = cartItems.find((i) => key(i) === key(line)) || {};
    return { ...template, ...line, price: line.price, quantity: line.quantity, isAuctionPrice: Boolean(line.isAuctionPrice) };
  });
}
