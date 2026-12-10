"use client";
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  updateShippingMethod,
  updateShippingCost,
} from "@/redux/checkoutSlice";
import { ChevronLeft, ArrowRight, Truck } from "lucide-react";
import Link from "next/link";
import CheckoutShell, { Panel, ReviewRow, focus } from "@/components/checkout/CheckoutShell";
import { cx, btn } from "@/components/home/tw";
import { useRouter } from "next/navigation";

import { zoneFor } from "@/lib/delivery";
import { track, gaItem, itemsValue } from "@/lib/analytics";

export default function ShippingPage() {
  const dispatch = useDispatch();
  const router = useRouter();
  const checkout = useSelector((state) => state.checkout);
  const cartItems = useSelector((state) => state.cart.items);

  useEffect(() => {
    if (!checkout.email || !checkout.shippingAddress.address) {
      router.replace("/checkout");
    }
  }, [checkout.email, checkout.shippingAddress.address, router]);

  const addr = checkout.shippingAddress;
  // The charge depends on where it's going; the server applies the same table to the order
  const zone = zoneFor(addr.city, addr.municipality);
  const shippingMethods = [
    {
      id: "standard",
      name: "Standard",
      price: zone.cost,
      duration: zone.eta ? `${zone.label} · ${zone.eta}` : `${zone.label} · by courier, we'll confirm the date when we call`,
    },
  ];
  const [selectedMethod, setSelectedMethod] = useState(checkout.shippingMethod || "standard");
  const selectedCost = shippingMethods.find((m) => m.id === selectedMethod)?.price ?? zone.cost;

  useEffect(() => {
    dispatch(updateShippingMethod(selectedMethod));
    dispatch(updateShippingCost(selectedCost));
  }, [selectedMethod, selectedCost, dispatch]);

  const shipTo = [addr.address, addr.apartment, addr.city].filter(Boolean).join(", ");
  const name = [addr.firstName, addr.lastName].filter(Boolean).join(" ");

  return (
    <CheckoutShell step={2} title="How should it get to you?">
      <div className="flex flex-col gap-4">
        <Panel>
          <ReviewRow label="Contact" value={[checkout.email, checkout.phone].filter(Boolean).join(" · ")} href="/checkout" />
          <ReviewRow label="Deliver to" value={[name, shipTo].filter(Boolean).join(", ")} href="/checkout" />
        </Panel>

        <Panel title="Delivery method">
          <fieldset className="m-0 p-0 border-0 flex flex-col gap-3">
            <legend className="sr-only">Delivery method</legend>
            {shippingMethods.map((method) => {
              const checked = selectedMethod === method.id;
              return (
                <label
                  key={method.id}
                  className={cx(
                    "flex items-center gap-4 p-5 rounded-2xl cursor-pointer transition-[box-shadow,background-color] duration-150",
                    checked ? "bg-dt-paper ring-2 ring-dt-ink" : "bg-dt-white ring-1 ring-dt-rule hover:ring-dt-ink2",
                    "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-dt-focus has-[:focus-visible]:outline-offset-2"
                  )}
                >
                  <input
                    type="radio"
                    name="shipping"
                    value={method.id}
                    checked={checked}
                    onChange={() => setSelectedMethod(method.id)}
                    className="sr-only"
                  />
                  <span aria-hidden="true" className={cx("inline-grid place-items-center w-5 h-5 rounded-full ring-2 flex-none", checked ? "ring-dt-ink" : "ring-dt-rule")}>
                    {checked && <span className="w-2.5 h-2.5 rounded-full bg-dt-ink" />}
                  </span>
                  <Truck size={22} aria-hidden="true" className="flex-none text-dt-ink2" />
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold">{method.name} delivery</span>
                    <span className="block mt-0.5 text-dt-sm text-dt-ink2">{method.duration}</span>
                  </span>
                  <span className="font-semibold tabular-nums">Rs {method.price.toLocaleString()}</span>
                </label>
              );
            })}
          </fieldset>
          <p className="m-0 mt-4 text-dt-sm text-dt-ink2">
            Delivery is Rs 100 in the valley, Rs 170 to Pokhara, Butwal and Narayanghat, and Rs 200 elsewhere.{" "}
            <Link href="/shipping" className={cx("underline underline-offset-2 hover:text-dt-ink", focus)}>Delivery details</Link>
          </p>
        </Panel>

        <div className="flex items-center justify-between gap-4 mt-4 max-[640px]:flex-col-reverse max-[640px]:items-stretch">
          <Link href="/checkout" className={cx("inline-flex items-center justify-center gap-1.5 min-h-11 text-dt-sm font-medium text-dt-ink2 hover:text-dt-ink rounded-full", focus)}>
            <ChevronLeft size={16} aria-hidden="true" />
            Back to information
          </Link>
          <Link
            href="/checkout/payment"
            onClick={() =>
              track("add_shipping_info", {
                currency: "NPR",
                value: itemsValue(cartItems),
                shipping_tier: zone.label,
                items: cartItems.map((i) => gaItem(i)),
              })
            }
            className={cx(btn, "!min-h-14 !px-8 !text-base max-[640px]:w-full")}>
            Continue to payment
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </CheckoutShell>
  );
}
