"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft, RefreshCw, Link2, Check, CalendarClock, PackageCheck, Truck, MapPin, Phone, MessageCircle,
  Banknote, X, AlertCircle, PackageX,
} from "lucide-react";
import { cx, btn, btnDark, btnQuiet, iconBtn } from "@/components/home/tw";
import { Panel, Field, focus } from "@/components/checkout/CheckoutShell";
import { getCDNImageUrl } from "@/utils/imageUtils";
import { fetchTracking, cancelOrder, rememberOrder } from "@/utils/trackingApi";
import { StatusPill, ProgressSteps, HistoryList, fmtMoney, fmtDate, fmtDateTime, fmtWindow, timeAgo } from "./parts";

const REFRESH_MS = 60_000;
const SUPPORT_PHONE = process.env.NEXT_PUBLIC_SUPPORT_PHONE || "";
const SUPPORT_WHATSAPP = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || SUPPORT_PHONE;

export default function OrderTracking({ orderId }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [checkedAt, setCheckedAt] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const [copied, setCopied] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [announce, setAnnounce] = useState("");
  const lastStatus = useRef(null);

  const load = useCallback(
    async ({ quiet = false } = {}) => {
      if (quiet) setRefreshing(true);
      try {
        const res = await fetchTracking(orderId);
        if (lastStatus.current && lastStatus.current !== res.status) {
          setAnnounce(`Order status changed: ${res.headline}`);
        }
        lastStatus.current = res.status;
        setData(res);
        setError(null);
        setCheckedAt(Date.now());
        rememberOrder(res);
      } catch (e) {
        // A failed background refresh keeps the last good view
        if (!quiet) setError(e);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [orderId]
  );

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  // Keep an active order fresh: poll while the tab is visible, and check again when the customer comes back to it
  const active = data?.state === "active";
  useEffect(() => {
    if (!active) return;
    const tick = () => document.visibilityState === "visible" && load({ quiet: true });
    const id = window.setInterval(tick, REFRESH_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - (checkedAt || 0) > 15_000) load({ quiet: true });
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [active, load, checkedAt]);

  // Re-render "checked x min ago"
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link to your order", window.location.href);
    }
  };

  if (loading) return <TrackingSkeleton />;
  if (error) return <TrackingError error={error} onRetry={() => { setLoading(true); load(); }} />;
  if (!data) return null;

  const stopped = data.state === "stopped";
  const delivered = data.state === "delivered";
  const itemCount = data.items.reduce((n, i) => n + (Number(i.quantity) || 0), 0);
  const payment = data.payment;
  const cod = !payment || /cod|cash/i.test(payment.method);

  return (
    <div className="w-full max-w-[1200px] mx-auto px-8 pt-8 pb-24 max-[640px]:px-4 max-[640px]:pt-5 max-[640px]:pb-16">
      <p className="sr-only" role="status" aria-live="polite">{announce}</p>

      {/* Top bar */}
      <div className="flex items-center justify-between gap-4 mb-6 max-[640px]:mb-4">
        <Link href="/tracking" className={cx("inline-flex items-center gap-1.5 min-h-11 text-dt-sm font-medium text-dt-ink2 hover:text-dt-ink rounded-full", focus)}>
          <ArrowLeft size={16} aria-hidden="true" />
          Track another order
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-dt-xs text-dt-muted max-[480px]:hidden" aria-live="off">
            {refreshing ? "Checking…" : checkedAt ? `Checked ${timeAgo(checkedAt, now)}` : ""}
          </span>
          <button type="button" onClick={() => load({ quiet: true })} disabled={refreshing} className={iconBtn} aria-label="Check for updates">
            <RefreshCw size={17} aria-hidden="true" className={cx(refreshing && "animate-spin motion-reduce:animate-none")} />
          </button>
          <button type="button" onClick={copyLink} className={iconBtn} aria-label={copied ? "Link copied" : "Copy link to this page"}>
            {copied ? <Check size={17} aria-hidden="true" /> : <Link2 size={17} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Status hero */}
      <section aria-labelledby="status-h" className="p-10 rounded-3xl bg-dt-white ring-1 ring-[oklch(17.5%_0.01_255/0.06)] max-[960px]:p-8 max-[640px]:p-5 max-[640px]:rounded-[20px]">
        <div className="flex items-start justify-between gap-8 max-[960px]:flex-col max-[960px]:gap-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-dt-sm text-dt-ink2">
              <span>
                Order <span className="font-semibold text-dt-ink tabular-nums">#{data.number}</span>
              </span>
              <span aria-hidden="true" className="text-dt-rule">/</span>
              <span>Placed {fmtDate(data.placed_at)}</span>
              <StatusPill state={data.state}>{data.status}</StatusPill>
            </div>
            <h1 id="status-h" className="m-0 mt-4 !font-heading font-normal text-dt-section leading-[1.05] tracking-[-0.022em] text-balance">
              {data.headline}
            </h1>
            <p className="m-0 mt-3 max-w-[48ch] text-dt-md text-dt-ink2 text-pretty">{data.message}</p>
          </div>

          <EtaCard data={data} />
        </div>

        <div className="mt-10 pt-8 border-t border-dt-rule max-[640px]:mt-6 max-[640px]:pt-6">
          <h2 className="sr-only">Progress</h2>
          <ProgressSteps steps={data.steps} stopped={stopped} />
        </div>
      </section>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_380px] gap-4 items-start max-[1024px]:grid-cols-1">
        <div className="flex flex-col gap-4 min-w-0">
          <Panel title="Tracking history">
            {data.history.length ? (
              <HistoryList history={data.history} />
            ) : (
              <p className="m-0 text-dt-sm text-dt-ink2">No updates yet. We'll add each step here as it happens.</p>
            )}
          </Panel>

          <Panel title={`In this order · ${itemCount} ${itemCount === 1 ? "item" : "items"}`}>
            <ul className="m-0 p-0 list-none flex flex-col gap-4">
              {data.items.map((item, idx) => (
                <li key={`${item.product_id}-${idx}`} className="flex items-center gap-4">
                  <span className="relative flex-none w-16 h-16 rounded-2xl bg-dt-paper2 overflow-hidden">
                    {item.image && (
                      <Image src={getCDNImageUrl(item.image)} alt="" fill sizes="64px" className="object-contain p-1.5 mix-blend-multiply" />
                    )}
                  </span>
                  <span className="flex-1 min-w-0">
                    <Link
                      href={`/product/${item.product_id}`}
                      className={cx("text-dt-sm font-medium leading-[1.4] line-clamp-2 hover:underline underline-offset-[0.2em] rounded-sm", focus)}
                    >
                      {item.name}
                    </Link>
                    <span className="block mt-0.5 text-dt-xs text-dt-muted">
                      {[item.color, item.variant, `Qty ${item.quantity}`].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  <span className="text-dt-sm font-semibold tabular-nums whitespace-nowrap">{fmtMoney(item.total)}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <aside className="flex flex-col gap-4 min-w-0" aria-label="Order details">
          {data.delivery && (
            <Panel title="Delivery">
              <dl className="m-0 flex flex-col gap-4 text-dt-sm">
                {data.delivery.name && <Row icon={PackageCheck} label="For">{data.delivery.name}</Row>}
                {data.delivery.address && <Row icon={MapPin} label="To">{data.delivery.address}</Row>}
                {data.delivery.phone && <Row icon={Phone} label="Phone"><span className="tabular-nums">{data.delivery.phone}</span></Row>}
                <Row icon={Truck} label="Method">{data.delivery.method} delivery</Row>
              </dl>
              {!data.is_owner && (
                <p className="m-0 mt-5 text-dt-xs text-dt-muted">Some details are hidden to protect your privacy. Sign in to see them in full.</p>
              )}
            </Panel>
          )}

          {payment && (
            <Panel title="Payment">
              <dl className="m-0 flex flex-col gap-2.5 text-dt-sm">
                <Line label="Subtotal" value={fmtMoney(payment.subtotal)} />
                <Line label="Delivery" value={fmtMoney(payment.shipping)} />
                {payment.bundle_discount > 0 && <Line label="Bundle saving" value={`−${fmtMoney(payment.bundle_discount)}`} strong />}
                {payment.discount > 0 && <Line label="Discount" value={`−${fmtMoney(payment.discount)}`} strong />}
                <div className="flex justify-between items-baseline gap-4 mt-1 pt-3 border-t border-dt-rule">
                  <dt className="font-semibold">{cod && !delivered && !stopped ? "To pay on delivery" : "Total"}</dt>
                  <dd className="m-0 text-dt-index font-light leading-none tabular-nums">{fmtMoney(payment.total)}</dd>
                </div>
              </dl>
              <p className="m-0 mt-5 flex items-center gap-2 text-dt-sm text-dt-ink2">
                <Banknote size={17} aria-hidden="true" className="flex-none" />
                {cod ? "Cash on delivery" : payment.method}
                {payment.status && <span className="text-dt-muted">· {payment.status}</span>}
              </p>
            </Panel>
          )}

          <Panel title="Need help?">
            <p className="m-0 text-dt-sm text-dt-ink2">
              Quote order <span className="font-semibold text-dt-ink tabular-nums">#{data.number}</span> and we'll sort it out.
            </p>
            <div className="mt-5 flex flex-col gap-2">
              {SUPPORT_PHONE && (
                <a href={`tel:${SUPPORT_PHONE.replace(/\s/g, "")}`} className={cx(btnQuiet, "w-full")}>
                  <Phone size={17} aria-hidden="true" />
                  Call {SUPPORT_PHONE}
                </a>
              )}
              {SUPPORT_WHATSAPP && (
                <a
                  href={`https://wa.me/${SUPPORT_WHATSAPP.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi, I have a question about order #${data.number}.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cx(btnQuiet, "w-full")}
                >
                  <MessageCircle size={17} aria-hidden="true" />
                  Message us on WhatsApp
                </a>
              )}
              {data.can_cancel && (
                <button type="button" onClick={() => setCancelOpen(true)} className={cx(btnQuiet, "w-full hover:!bg-[oklch(50%_0.2_27)] hover:!border-[oklch(50%_0.2_27)]")}>
                  <PackageX size={17} aria-hidden="true" />
                  Cancel this order
                </button>
              )}
              {!SUPPORT_PHONE && !SUPPORT_WHATSAPP && !data.can_cancel && (
                <Link href="/store" className={cx(btnDark, "w-full")}>Continue shopping</Link>
              )}
            </div>
            {data.can_cancel && (
              <p className="m-0 mt-3 text-dt-xs text-dt-muted">You can cancel online until we confirm your order.</p>
            )}
          </Panel>
        </aside>
      </div>

      {cancelOpen && (
        <CancelDialog
          data={data}
          onClose={() => setCancelOpen(false)}
          onCancelled={(res) => {
            lastStatus.current = res.status;
            setData(res);
            setCheckedAt(Date.now());
            rememberOrder(res);
            setCancelOpen(false);
            setAnnounce("Your order has been cancelled.");
          }}
        />
      )}
    </div>
  );
}

function EtaCard({ data }) {
  const base = "flex-none w-[300px] p-6 rounded-2xl max-[960px]:w-full max-[640px]:p-5";
  if (data.state === "delivered") {
    return (
      <div className={cx(base, "bg-[oklch(95%_0.035_155)]")}>
        <p className="m-0 flex items-center gap-2 text-dt-sm text-[oklch(36%_0.08_155)]">
          <PackageCheck size={17} aria-hidden="true" /> Delivered
        </p>
        <p className="m-0 mt-2 text-dt-title font-semibold tabular-nums">{fmtDateTime(data.delivered_at)}</p>
      </div>
    );
  }
  if (data.state === "stopped") {
    return (
      <div className={cx(base, "bg-dt-paper")}>
        <p className="m-0 flex items-center gap-2 text-dt-sm text-dt-ink2">
          <X size={17} aria-hidden="true" /> {data.status}
        </p>
        <p className="m-0 mt-2 text-dt-title font-semibold tabular-nums">{fmtDateTime(data.updated_at)}</p>
      </div>
    );
  }
  const late = data.estimate?.late;
  return (
    <div className={cx(base, "bg-dt-black text-dt-onblack")}>
      <p className="m-0 flex items-center gap-2 text-dt-sm text-dt-onblackmuted">
        <CalendarClock size={17} aria-hidden="true" /> {late ? "Expected by" : "Estimated delivery"}
      </p>
      <p className="m-0 mt-2 text-dt-title font-semibold tabular-nums text-balance">{fmtWindow(data.estimate)}</p>
      {late && <p className="m-0 mt-2 text-dt-xs text-dt-onblackmuted">Running a little behind. We'll update this page as it moves.</p>}
      {!late && data.status === "Out for delivery" && (
        <p className="m-0 mt-2 text-dt-xs text-dt-onblackmuted">Arriving today. Our rider will call before they reach you.</p>
      )}
    </div>
  );
}

function Row({ icon: Icon, label, children }) {
  return (
    <div className="flex gap-3">
      <Icon size={17} aria-hidden="true" className="flex-none mt-0.5 text-dt-muted" />
      <div className="min-w-0">
        <dt className="text-dt-xs text-dt-muted">{label}</dt>
        <dd className="m-0 mt-0.5 text-dt-ink [overflow-wrap:anywhere]">{children}</dd>
      </div>
    </div>
  );
}

function Line({ label, value, strong }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-dt-ink2">{label}</dt>
      <dd className={cx("m-0 tabular-nums", strong && "font-semibold")}>{value}</dd>
    </div>
  );
}

function CancelDialog({ data, onClose, onCancelled }) {
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const needsPhone = !data.is_owner;

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !busy && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [busy, onClose]);

  const submit = async (e) => {
    e.preventDefault();
    if (needsPhone && phone.replace(/\D/g, "").length < 7) {
      setError({ field: "phone", message: "Enter the phone number you ordered with." });
      return;
    }
    setBusy(true);
    setError(null);
    try {
      onCancelled(await cancelOrder(data.id, { phone, reason }));
    } catch (err) {
      setError({ field: err.field, message: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1100] flex items-center justify-center p-4 bg-[oklch(17.5%_0.01_255/0.4)]" onClick={() => !busy && onClose()}>
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-h"
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[440px] p-8 rounded-3xl bg-dt-white shadow-dt-nav max-[640px]:p-6"
      >
        <button type="button" onClick={onClose} disabled={busy} aria-label="Close" className={cx("absolute top-4 right-4 inline-grid place-items-center w-10 h-10 rounded-full hover:bg-dt-paper2", focus)}>
          <X size={18} aria-hidden="true" />
        </button>
        <h2 id="cancel-h" className="m-0 !font-heading font-normal text-dt-title tracking-[-0.02em]">Cancel order #{data.number}?</h2>
        <p className="m-0 mt-2 text-dt-sm text-dt-ink2">
          Nothing will be delivered and you won't be charged. This can't be undone.
        </p>

        <div className="mt-6 flex flex-col gap-4">
          {needsPhone && (
            <Field
              id="cancel-phone"
              label="Phone number"
              hint="(the one you ordered with)"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              autoFocus
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (error?.field === "phone") setError(null);
              }}
              error={error?.field === "phone" ? error.message : null}
            />
          )}
          <div className="flex flex-col gap-2">
            <label htmlFor="cancel-reason" className="text-dt-sm font-medium text-dt-ink">
              Reason <span className="font-normal text-dt-muted">(optional)</span>
            </label>
            <select
              id="cancel-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="h-12 w-full px-4 rounded-xl bg-dt-paper border-0 text-base text-dt-ink ring-1 ring-dt-rule focus:outline-none focus:ring-2 focus:ring-dt-ink focus:bg-dt-white"
            >
              <option value="">Choose a reason</option>
              <option>Ordered by mistake</option>
              <option>Ordered twice</option>
              <option>Found a better price</option>
              <option>Delivery takes too long</option>
              <option>Want to change items or address</option>
              <option>Other</option>
            </select>
          </div>
        </div>

        {error && error.field !== "phone" && (
          <p role="alert" className="m-0 mt-4 flex gap-2 text-dt-sm text-[oklch(50%_0.2_27)]">
            <AlertCircle size={17} aria-hidden="true" className="flex-none mt-0.5" />
            {error.message}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-2">
          <button
            type="submit"
            disabled={busy}
            autoFocus={!needsPhone}
            className={cx(btnDark, "w-full !min-h-14 !text-base hover:!bg-[oklch(50%_0.2_27)] hover:!border-[oklch(50%_0.2_27)] hover:!text-dt-onblack")}
          >
            {busy ? "Cancelling…" : "Yes, cancel order"}
          </button>
          <button type="button" onClick={onClose} disabled={busy} className={cx(btnQuiet, "w-full")}>
            Keep my order
          </button>
        </div>
      </form>
    </div>
  );
}

function TrackingError({ error, onRetry }) {
  const notFound = error?.status === 404 || error?.status === 400;
  return (
    <div className="w-full max-w-[640px] mx-auto px-8 pt-16 pb-24 max-[640px]:px-4 max-[640px]:pt-10">
      <Panel className="text-center flex flex-col items-center !py-12">
        <span className="inline-grid place-items-center w-14 h-14 rounded-full bg-dt-paper2 text-dt-ink2">
          <AlertCircle size={26} aria-hidden="true" />
        </span>
        <h1 className="m-0 mt-6 !font-heading font-normal text-dt-hero leading-[1.1] tracking-[-0.02em]">
          {notFound ? "We couldn't find that order" : "Tracking isn't loading"}
        </h1>
        <p className="m-0 mt-3 max-w-[40ch] text-dt-md text-dt-ink2">
          {notFound
            ? "The link may be incomplete. Look it up with your order number and phone instead."
            : "Check your connection and try again."}
        </p>
        <div className="mt-8 flex gap-3 flex-wrap justify-center max-[640px]:flex-col max-[640px]:w-full">
          {!notFound && (
            <button type="button" onClick={onRetry} className={btnDark}>
              <RefreshCw size={17} aria-hidden="true" /> Try again
            </button>
          )}
          <Link href="/tracking" className={btn}>Find my order</Link>
        </div>
      </Panel>
    </div>
  );
}

function TrackingSkeleton() {
  const bar = "rounded-lg bg-dt-paper2 animate-pulse motion-reduce:animate-none";
  return (
    <div className="w-full max-w-[1200px] mx-auto px-8 pt-8 pb-24 max-[640px]:px-4" aria-busy="true">
      <p className="sr-only" role="status">Loading your order…</p>
      <div className={cx(bar, "h-6 w-44 mb-6")} />
      <div className="p-10 rounded-3xl bg-dt-white max-[640px]:p-5">
        <div className={cx(bar, "h-4 w-64")} />
        <div className={cx(bar, "h-12 w-80 max-w-full mt-5")} />
        <div className={cx(bar, "h-4 w-96 max-w-full mt-4")} />
        <div className="mt-10 grid grid-cols-5 gap-4 max-[640px]:grid-cols-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-3 max-[640px]:flex-row">
              <div className={cx(bar, "w-8 h-8 !rounded-full")} />
              <div className={cx(bar, "h-3 w-20")} />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_380px] gap-4 max-[1024px]:grid-cols-1">
        <div className={cx(bar, "h-64 !rounded-3xl")} />
        <div className={cx(bar, "h-64 !rounded-3xl")} />
      </div>
    </div>
  );
}
