"use client";

import Link from "next/link";
import Image from "next/image";
import { Check, LockKeyhole, ChevronRight } from "lucide-react";
import { OrderSummary } from "@/components/orderSummary";
import { fontVars } from "@/components/home/fonts";
import { cx } from "@/components/home/tw";

export const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2";

const STEPS = [
  { n: 1, label: "Information", href: "/checkout" },
  { n: 2, label: "Shipping", href: "/checkout/shipping" },
  { n: 3, label: "Payment", href: "/checkout/payment" },
];

// The checkout frame: logo, step tracker and the order summary beside the form
export default function CheckoutShell({ step, title, children, summary = true }) {
  return (
    <div className={cx(fontVars, "min-h-screen bg-dt-paper font-albert text-dt-ink")}>
      <header className="w-full max-w-[1200px] mx-auto px-8 pt-8 pb-6 flex items-center justify-between gap-6 max-[640px]:px-5 max-[640px]:pt-5 max-[640px]:pb-4">
        <Link href="/" className={cx("rounded-md", focus)} aria-label="Digitech home">
          <Image src="/images/digiblack.png" alt="Digitech" width={96} height={96} priority className="w-[84px] h-auto max-[640px]:w-16" />
        </Link>
        <p className="m-0 inline-flex items-center gap-2 text-dt-sm text-dt-ink2">
          <LockKeyhole size={15} aria-hidden="true" />
          Secure checkout
        </p>
      </header>

      <div className={cx("w-full max-w-[1200px] mx-auto px-8 pb-24 grid gap-10", summary ? "grid-cols-[minmax(0,1fr)_400px]" : "grid-cols-1 max-w-[760px]", " items-start max-[1024px]:!flex max-[1024px]:flex-col max-[1024px]:gap-6 max-[640px]:px-4 max-[640px]:pb-16")}>
        <main className="min-w-0 w-full order-1 max-[1024px]:order-2">
          {/* Step tracker */}
          {step <= 3 && (
          <nav aria-label="Checkout steps" className="mb-8 max-[640px]:mb-6">
            <ol className="m-0 p-0 list-none flex items-center gap-2 max-[480px]:gap-1">
              {STEPS.map((s, i) => {
                const done = s.n < step;
                const current = s.n === step;
                const inner = (
                  <>
                    <span
                      className={cx(
                        "inline-grid place-items-center w-7 h-7 rounded-full text-xs font-bold tabular-nums",
                        done && "bg-dt-black text-dt-onblack",
                        current && "bg-dt-orange text-dt-ink",
                        !done && !current && "bg-dt-white text-dt-muted ring-1 ring-dt-rule"
                      )}
                    >
                      {done ? <Check size={14} aria-hidden="true" /> : s.n}
                    </span>
                    <span className={cx("text-dt-sm", current ? "font-semibold text-dt-ink" : done ? "text-dt-ink" : "text-dt-muted", !current && "max-[480px]:sr-only")}>{s.label}</span>
                  </>
                );
                return (
                  <li key={s.n} className="flex items-center gap-2">
                    {done ? (
                      <Link href={s.href} className={cx("inline-flex items-center gap-2 rounded-full pr-1 hover:underline underline-offset-[0.25em]", focus)}>
                        {inner}
                      </Link>
                    ) : (
                      <span className="inline-flex items-center gap-2" aria-current={current ? "step" : undefined}>
                        {inner}
                      </span>
                    )}
                    {i < STEPS.length - 1 && <ChevronRight size={16} aria-hidden="true" className="text-dt-muted mx-1 max-[480px]:mx-0" />}
                  </li>
                );
              })}
            </ol>
          </nav>
          )}

          {title && <h1 className="m-0 mb-8 !font-heading font-normal text-dt-section leading-[1.08] tracking-[-0.022em] max-[640px]:mb-6">{title}</h1>}
          {children}
        </main>

        {summary && (
          <aside aria-label="Order summary" className="w-full order-2 sticky top-8 max-[1024px]:static max-[1024px]:order-1">
            <OrderSummary />
          </aside>
        )}
      </div>
    </div>
  );
}

// A white panel for a group of fields
export function Panel({ title, children, className }) {
  return (
    <section className={cx("p-8 rounded-3xl bg-dt-white ring-1 ring-[oklch(17.5%_0.01_255/0.06)] max-[640px]:p-5 max-[640px]:rounded-[20px]", className)}>
      {title && <h2 className="m-0 mb-6 !font-albert text-dt-lg font-semibold tracking-[-0.01em]">{title}</h2>}
      {children}
    </section>
  );
}

// A labelled text field; pass react-hook-form's register() result through `field`
export function Field({ id, label, hint, error, field, className, ...rest }) {
  return (
    <div className={cx("flex flex-col gap-2 min-w-0", className)}>
      <label htmlFor={id} className="text-dt-sm font-medium text-dt-ink">
        {label}
        {hint && <span className="font-normal text-dt-muted"> {hint}</span>}
      </label>
      <input
        id={id}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cx(
          "h-12 w-full px-4 rounded-xl bg-dt-paper border-0 text-base text-dt-ink placeholder:text-dt-muted",
          "ring-1 focus:outline-none focus:ring-2 focus:bg-dt-white transition-[box-shadow,background-color] duration-150",
          error ? "ring-[oklch(55%_0.2_27)] focus:ring-[oklch(55%_0.2_27)]" : "ring-dt-rule focus:ring-dt-ink"
        )}
        {...field}
        {...rest}
      />
      {error && (
        <p id={`${id}-error`} className="m-0 text-dt-xs font-medium text-[oklch(50%_0.2_27)]">
          {error}
        </p>
      )}
    </div>
  );
}

// A summary row on the review steps: what was entered, with a way back to change it
export function ReviewRow({ label, value, href }) {
  return (
    <div className="flex items-start justify-between gap-4 py-4 border-t border-dt-rule first:border-t-0 first:pt-0 last:pb-0">
      <div className="min-w-0 flex flex-col gap-1 sm:flex-row sm:gap-6">
        <span className="w-28 flex-none text-dt-sm text-dt-muted">{label}</span>
        <span className="text-dt-sm text-dt-ink [overflow-wrap:anywhere]">{value}</span>
      </div>
      <Link href={href} className={cx("flex-none text-dt-sm font-medium underline underline-offset-[0.25em] hover:text-dt-orange2 rounded-sm", focus)}>
        Change
      </Link>
    </div>
  );
}
