"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { ArrowRight, AlertCircle, ChevronRight, Package, X } from "lucide-react";
import { cx, btn } from "@/components/home/tw";
import { Panel, Field, focus } from "@/components/checkout/CheckoutShell";
import { getCDNImageUrl } from "@/utils/imageUtils";
import { lookupOrder, fetchMyOrders, getRecentOrders, forgetOrder } from "@/utils/trackingApi";
import { StatusPill, fmtDate, fmtMoney, timeAgo } from "./parts";

export function TrackOrderForm() {
  const router = useRouter();
  const [number, setNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const ref = number.trim().replace(/^#/, "");
    const next = {};
    if (ref.replace(/[^0-9a-f]/gi, "").length < 8) next.number = "Enter the 8-character order number from your confirmation.";
    if (phone.replace(/\D/g, "").length < 7) next.phone = "Enter the phone number you ordered with.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      const { id } = await lookupOrder(ref, phone);
      router.push(`/tracking/${id}`);
    } catch (err) {
      setErrors({
        form: err.status === 429 ? "Too many tries. Wait a minute and try again." : err.message,
      });
      setBusy(false);
    }
  };

  return (
    <Panel>
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <Field
          id="order-number"
          label="Order number"
          placeholder="e.g. 3F9A1C2B"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          error={errors.number}
          className="[&_input]:uppercase [&_input]:tracking-[0.06em] [&_input]:tabular-nums [&_input::placeholder]:normal-case [&_input::placeholder]:tracking-normal"
        />
        <Field
          id="order-phone"
          label="Phone number"
          hint="(used at checkout)"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="98XXXXXXXX"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          error={errors.phone}
        />
        {errors.form && (
          <p role="alert" className="m-0 flex gap-2 p-4 rounded-2xl bg-[oklch(96%_0.02_27)] text-dt-sm text-[oklch(45%_0.17_27)]">
            <AlertCircle size={17} aria-hidden="true" className="flex-none mt-0.5" />
            {errors.form}
          </p>
        )}
        <button type="submit" disabled={busy} className={cx(btn, "!min-h-14 !text-base w-full")}>
          {busy ? "Finding your order…" : "Track order"}
          {!busy && <ArrowRight size={18} aria-hidden="true" />}
        </button>
      </form>
    </Panel>
  );
}

// Signed in: every order on the account. Otherwise: the orders tracked on this device.
export function OrderShortcuts() {
  const isLoggedIn = useSelector((state) => state.access?.isAuthenticated);
  const [mine, setMine] = useState(null);
  const [recent, setRecent] = useState([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setRecent(getRecentOrders());
  }, []);

  useEffect(() => {
    if (!isLoggedIn) return;
    let live = true;
    fetchMyOrders()
      .then((list) => live && setMine(list))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [isLoggedIn]);

  if (isLoggedIn && !failed) {
    if (mine === null) {
      return (
        <Panel title="Your orders">
          <div className="flex flex-col gap-3" aria-busy="true">
            {[0, 1].map((i) => <div key={i} className="h-[72px] rounded-2xl bg-dt-paper2 animate-pulse motion-reduce:animate-none" />)}
          </div>
        </Panel>
      );
    }
    return (
      <Panel title="Your orders">
        {mine.length === 0 ? (
          <div className="flex flex-col items-start gap-4">
            <p className="m-0 text-dt-sm text-dt-ink2">You haven't placed an order with this account yet.</p>
            <Link href="/store" className={cx("text-dt-sm font-semibold underline underline-offset-[0.25em] rounded-sm", focus)}>Start shopping</Link>
          </div>
        ) : (
          <ul className="m-0 p-0 list-none flex flex-col">
            {mine.map((o) => (
              <li key={o.id} className="border-t border-dt-rule first:border-t-0 first:[&>div]:pt-0 last:[&>div]:pb-0">
                <OrderRow
                  href={`/tracking/${o.id}`}
                  image={o.first_item?.image}
                  title={o.first_item?.name || `Order #${o.number}`}
                  meta={[`#${o.number}`, fmtDate(o.placed_at), `${o.item_count} ${o.item_count === 1 ? "item" : "items"}`, fmtMoney(o.total)].join(" · ")}
                  pill={<StatusPill state={o.state}>{o.headline}</StatusPill>}
                />
              </li>
            ))}
          </ul>
        )}
      </Panel>
    );
  }

  if (!recent.length) {
    return (
      <Panel>
        <p className="m-0 text-dt-sm text-dt-ink2">
          Have an account?{" "}
          <Link href="/auth/login" className={cx("font-semibold text-dt-ink underline underline-offset-[0.25em] rounded-sm", focus)}>
            Sign in
          </Link>{" "}
          to see every order without typing a number.
        </p>
      </Panel>
    );
  }

  return (
    <Panel title="Recently tracked on this device">
      <ul className="m-0 p-0 list-none flex flex-col">
        {recent.map((o) => (
          <li key={o.id} className="relative border-t border-dt-rule first:border-t-0 first:[&>div]:pt-0 last:[&>div]:pb-0">
            <OrderRow
              href={`/tracking/${o.id}`}
              title={`Order #${o.number}`}
              meta={o.seenAt ? `Checked ${timeAgo(o.seenAt)}` : ""}
              pill={o.headline ? <StatusPill state={o.state}>{o.headline}</StatusPill> : null}
              trailing={
                <button
                  type="button"
                  onClick={() => {
                    forgetOrder(o.id);
                    setRecent(getRecentOrders());
                  }}
                  aria-label={`Remove order ${o.number} from this list`}
                  className={cx("relative z-[1] inline-grid place-items-center w-9 h-9 rounded-full text-dt-muted hover:bg-dt-paper2 hover:text-dt-ink", focus)}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              }
            />
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function OrderRow({ href, image, title, meta, pill, trailing }) {
  return (
    <div className="group relative flex items-center gap-4 py-4">
      <span className="relative flex-none grid place-items-center w-14 h-14 rounded-2xl bg-dt-paper2 overflow-hidden text-dt-muted">
        {image ? (
          <Image src={getCDNImageUrl(image)} alt="" fill sizes="56px" className="object-contain p-1.5 mix-blend-multiply" />
        ) : (
          <Package size={22} aria-hidden="true" />
        )}
      </span>
      <span className="flex-1 min-w-0">
        <Link
          href={href}
          className={cx(
            "block truncate text-dt-sm font-medium leading-[1.4] group-hover:underline underline-offset-[0.2em]",
            "after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-dt-focus focus-visible:after:rounded-2xl"
          )}
        >
          {title}
        </Link>
        {meta && <span className="block mt-0.5 text-dt-xs text-dt-muted tabular-nums [overflow-wrap:anywhere]">{meta}</span>}
        {pill && <span className="hidden max-[480px]:block mt-2">{pill}</span>}
      </span>
      {pill && <span className="max-[480px]:hidden">{pill}</span>}
      {trailing}
      <ChevronRight size={18} aria-hidden="true" className="flex-none text-dt-muted" />
    </div>
  );
}
