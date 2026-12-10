"use client";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import {
  updateEmail,
  updatePhone,
  updateNewsOptIn,
  updateShippingAddress,
  updateFirstName,
  updateLastName,
  updateMunicipality
} from "@/redux/checkoutSlice";
import Link from "next/link";
import { ArrowRight, ChevronLeft } from "lucide-react";
import CheckoutShell, { Panel, Field, focus } from "@/components/checkout/CheckoutShell";
import { cx, btn } from "@/components/home/tw";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { track, gaItem, itemsValue } from "@/lib/analytics";

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const checkout = useSelector((state) => state.checkout);
  const cartItems = useSelector((state) => state.cart.items);
  const hasItems = cartItems.length > 0;
  useEffect(() => {
    if (hasItems) track("begin_checkout", { currency: "NPR", value: itemsValue(cartItems), items: cartItems.map((i) => gaItem(i)) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasItems]);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: checkout.email,
      phone: checkout.phone,
      newsOptIn: checkout.newsOptIn,
      shippingAddress: {
        firstName: checkout.shippingAddress.firstName,
        lastName: checkout.shippingAddress.lastName,
        address: checkout.shippingAddress.address,
        apartment: checkout.shippingAddress.apartment,
        municipality: checkout.shippingAddress.municipality,
        city: checkout.shippingAddress.city,
        state: checkout.shippingAddress.state,
        country: checkout.shippingAddress.country,
      },
    },
  });

  const onSubmit = (data) => {
    dispatch(updateEmail(data.email));
    dispatch(updatePhone(data.phone));
    dispatch(updateNewsOptIn(data.newsOptIn));
    dispatch(updateShippingAddress(data.shippingAddress));
    router.replace("/checkout/shipping");
  };

  const req = (msg) => ({ required: msg, validate: (v) => (v || "").trim().length > 0 || msg });

  return (
    <CheckoutShell step={1} title="Where should we send it?">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <Panel title="Contact">
          <div className="grid grid-cols-2 gap-4 max-[640px]:!flex max-[640px]:flex-col">
            <Field
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              field={register("email", {
                ...req("Enter your email"),
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email, like you@example.com" },
              })}
              error={errors.email?.message}
            />
            <Field
              id="phone"
              label="Phone"
              type="tel"
              autoComplete="tel-national"
              inputMode="numeric"
              placeholder="98XXXXXXXX"
              field={register("phone", {
                ...req("Enter your phone number"),
                pattern: { value: /^9\d{9}$/, message: "Enter a 10-digit mobile number starting with 9" },
              })}
              error={errors.phone?.message}
            />
          </div>
          <label className="mt-5 inline-flex items-center gap-3 cursor-pointer text-dt-sm text-dt-ink2">
            <input type="checkbox" {...register("newsOptIn")} className="w-5 h-5 rounded-md accent-[oklch(17.5%_0.01_255)]" />
            Email me about new arrivals and offers
          </label>
        </Panel>

        <Panel title="Delivery address">
          <div className="grid grid-cols-2 gap-4 max-[640px]:!flex max-[640px]:flex-col">
            <Field
              id="firstName"
              label="First name"
              autoComplete="given-name"
              field={register("shippingAddress.firstName", req("Enter your first name"))}
              error={errors.shippingAddress?.firstName?.message}
            />
            <Field
              id="lastName"
              label="Last name"
              autoComplete="family-name"
              field={register("shippingAddress.lastName", req("Enter your last name"))}
              error={errors.shippingAddress?.lastName?.message}
            />
            <Field
              id="address"
              label="Street address"
              autoComplete="street-address"
              placeholder="House number and street"
              className="col-span-2"
              field={register("shippingAddress.address", req("Enter your street address"))}
              error={errors.shippingAddress?.address?.message}
            />
            <Field
              id="apartment"
              label="Tol, area or apartment"
              hint="(optional)"
              autoComplete="address-line2"
              field={register("shippingAddress.apartment")}
            />
            <Field
              id="city"
              label="City"
              autoComplete="address-level2"
              field={register("shippingAddress.city", req("Enter your city"))}
              error={errors.shippingAddress?.city?.message}
            />
          </div>
          <p className="m-0 mt-5 text-dt-sm text-dt-muted">Delivering within Nepal.</p>
        </Panel>

        <div className="flex items-center justify-between gap-4 mt-4 max-[640px]:flex-col-reverse max-[640px]:items-stretch">
          <Link href="/store" className={cx("inline-flex items-center justify-center gap-1.5 min-h-11 text-dt-sm font-medium text-dt-ink2 hover:text-dt-ink rounded-full", focus)}>
            <ChevronLeft size={16} aria-hidden="true" />
            Continue shopping
          </Link>
          <button type="submit" className={cx(btn, "!min-h-14 !px-8 !text-base max-[640px]:w-full")}>
            Continue to shipping
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </form>
    </CheckoutShell>
  );
}
