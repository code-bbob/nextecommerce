"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import {
  ArrowRight, Check, Copy, ExternalLink, Link2, Lock, Mail, MapPin, MessageCircle, Phone, Send, User, ChevronDown,
} from "lucide-react";
import { cx } from "@/components/home/tw";
import { getCDNImageUrl } from "@/utils/imageUtils";
import { getOrder, moveOrder, addNote } from "@/utils/adminOrdersApi";
import { Button, Card, StatusBadge, PipelineBar, focus } from "./ui";
import { CUSTOMER_SEES, STATUS_OPTIONS, STAGE_OF_STATUS, money, ago, when, whenLong, trackingUrl, whatsappLink, hoursSince } from "./orderMeta";

async function copy(text, what) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${what} copied`);
  } catch {
    window.prompt(`Copy ${what.toLowerCase()}`, text);
  }
}

// Everything about one order, and the controls to move it along.
// variant "drawer" is the quick view beside the list; "page" is the full order page.
export default function OrderPanel({ id, variant = "page", onUpdated, headerActions }) {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setOrder(await getOrder(id));
    } catch (e) {
      setError(e);
    }
  }, [id]);

  useEffect(() => {
    setOrder(null);
    load();
  }, [load]);

  const applied = (next, message) => {
    setOrder(next);
    onUpdated?.(next);
    if (message) toast.success(message);
  };

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="m-0 font-semibold">{error.status === 404 ? "Order not found" : "Couldn't load this order"}</p>
        <p className="m-0 mt-1 text-sm text-dt-muted">{error.message}</p>
        <Button className="mt-4" onClick={load}>Try again</Button>
      </div>
    );
  }
  if (!order) return <PanelSkeleton variant={variant} />;

  const drawer = variant === "drawer";
  const c = order.customer;
  const firstName = (c.name || "").split(" ")[0];
  const link = trackingUrl(order.id);
  const waText = `Hi ${firstName}, your Digitech order #${order.number} is ${CUSTOMER_SEES[order.status]?.split(":")[0].toLowerCase() || order.status.toLowerCase()}. Track it here: ${link}`;
  const waiting = STAGE_OF_STATUS[order.status] === "new" && hoursSince(order.created_at) >= 2;

  const header = (
    <div className={cx("flex items-start justify-between gap-4", drawer ? "px-6 pt-5 pb-4 border-b border-dt-rule" : "")}>
      <div className="min-w-0">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h2 className={cx("m-0 font-semibold tracking-[-0.01em] tabular-nums", drawer ? "text-lg" : "text-2xl")}>#{order.number}</h2>
          <StatusBadge status={order.status} />
          {waiting && (
            <span className="text-xs font-semibold text-[oklch(50%_0.16_45)]">Waiting {ago(order.created_at).replace(" ago", "")}</span>
          )}
        </div>
        <p className="m-0 mt-1 text-sm text-dt-muted">
          Placed {whenLong(order.created_at)} · {ago(order.created_at)}
        </p>
      </div>
      <div className="flex items-center gap-1 flex-none">{headerActions}</div>
    </div>
  );

  const body = (
    <div className={cx("grid gap-4", drawer ? "p-6" : "grid-cols-[minmax(0,1fr)_360px] items-start max-[1100px]:grid-cols-1")}>
      <div className="flex flex-col gap-4 min-w-0">
        <ActionCard order={order} onApplied={applied} />
        <ItemsCard order={order} />
        {drawer && <CustomerCard order={order} waText={waText} link={link} />}
        <ActivityCard order={order} onApplied={applied} />
      </div>
      {!drawer && (
        <div className="flex flex-col gap-4 min-w-0">
          <CustomerCard order={order} waText={waText} link={link} />
        </div>
      )}
    </div>
  );

  if (drawer) {
    return (
      <div className="flex flex-col h-full">
        {header}
        <div className="flex-1 overflow-y-auto overscroll-contain">{body}</div>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-5">
      {header}
      {body}
    </div>
  );
}

function ActionCard({ order, onApplied }) {
  const [busy, setBusy] = useState(null);
  const [more, setMore] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [target, setTarget] = useState(order.next_action?.status || order.status);
  const [note, setNote] = useState("");
  const [notify, setNotify] = useState(true);

  useEffect(() => {
    setTarget(order.next_action?.status || order.status);
    setConfirmCancel(false);
  }, [order.id, order.status, order.next_action?.status]);

  const move = async (status, opts = {}) => {
    setBusy(status);
    try {
      const next = await moveOrder(order.id, { status, note: opts.note, notify: opts.notify ?? true });
      onApplied(next, status === order.status ? "Note added" : `Moved to ${status}`);
      setNote("");
      setMore(false);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(null);
      setConfirmCancel(false);
    }
  };

  const stage = STAGE_OF_STATUS[order.status];
  const canCancel = stage === "new" || stage === "confirmed";
  const changing = target !== order.status;

  return (
    <Card bodyClassName="p-5">
      <PipelineBar status={order.status} />
      <p className="m-0 mt-3 text-sm text-dt-ink2">
        <span className="text-dt-muted">Customer sees: </span>
        {CUSTOMER_SEES[order.status] || order.status}
      </p>

      <div className="mt-4 flex items-center gap-2 flex-wrap">
        {order.next_action && (
          <Button variant="primary" size="lg" disabled={!!busy} onClick={() => move(order.next_action.status)}>
            {busy === order.next_action.status ? "Saving…" : order.next_action.label}
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        )}
        {canCancel && !confirmCancel && (
          <Button variant="danger" size="lg" disabled={!!busy} onClick={() => setConfirmCancel(true)}>Cancel order</Button>
        )}
        {canCancel && confirmCancel && (
          <span className="inline-flex items-center gap-2 h-11 pl-3 pr-1.5 rounded-lg bg-[oklch(97%_0.02_27)] ring-1 ring-[oklch(88%_0.05_27)]">
            <span className="text-sm font-medium text-[oklch(45%_0.16_27)]">Cancel this order?</span>
            <Button size="sm" variant="dark" className="!bg-[oklch(50%_0.2_27)]" disabled={!!busy} onClick={() => move("Cancelled")}>
              {busy === "Cancelled" ? "Cancelling…" : "Yes, cancel"}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirmCancel(false)}>Keep</Button>
          </span>
        )}
        <Button variant="ghost" size="lg" aria-expanded={more} onClick={() => setMore((v) => !v)} className="ml-auto">
          More
          <ChevronDown size={16} aria-hidden="true" className={cx("transition-transform", more && "rotate-180")} />
        </Button>
      </div>

      {more && (
        <form
          className="mt-4 pt-4 border-t border-dt-rule flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!changing && !note.trim()) return;
            move(target, { note, notify });
          }}
        >
          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 items-end max-[480px]:grid-cols-1">
            <label className="flex flex-col gap-1.5 min-w-0">
              <span className="text-xs font-medium text-dt-muted">Set status</span>
              <select
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className={cx("h-9 px-3 rounded-lg bg-dt-white ring-1 ring-inset ring-dt-rule text-sm", focus)}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}{s === order.status ? " (current)" : ""}</option>
                ))}
                {!STATUS_OPTIONS.includes(order.status) && <option value={order.status}>{order.status} (current)</option>}
              </select>
            </label>
            <Button type="submit" variant="dark" disabled={!!busy || (!changing && !note.trim())}>
              {busy ? "Saving…" : changing ? `Move to ${target}` : "Add note"}
            </Button>
          </div>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={255}
            rows={2}
            placeholder="Note (optional), e.g. Rider: Ram, 98XXXXXXXX"
            className={cx("w-full px-3 py-2 rounded-lg bg-dt-white ring-1 ring-inset ring-dt-rule text-sm resize-y placeholder:text-dt-muted", focus)}
          />
          <label className="inline-flex items-center gap-2 text-sm text-dt-ink2 cursor-pointer">
            <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} className="w-4 h-4 accent-[oklch(17.5%_0.01_255)]" />
            Show the note on the customer's tracking page
          </label>
          {changing && (
            <p className="m-0 text-xs text-dt-muted">
              The customer will see: <span className="text-dt-ink2">{CUSTOMER_SEES[target]}</span>
            </p>
          )}
        </form>
      )}
    </Card>
  );
}

function ItemsCard({ order }) {
  const p = order.payment;
  return (
    <Card title={`Items · ${order.item_count}`} bodyClassName="p-0">
      <ul className="m-0 p-0 list-none divide-y divide-dt-rule">
        {order.items.map((i, idx) => (
          <li key={`${i.product_id}-${idx}`} className="flex items-center gap-3 px-5 py-3">
            <span className="relative flex-none w-12 h-12 rounded-lg bg-dt-paper2 overflow-hidden">
              {i.image && <Image src={getCDNImageUrl(i.image)} alt="" fill sizes="48px" className="object-contain p-1 mix-blend-multiply" />}
            </span>
            <div className="min-w-0 flex-1">
              <Link href={`/product/${i.product_id}`} target="_blank" className={cx("text-sm font-medium leading-snug line-clamp-2 hover:underline rounded-sm", focus)}>
                {i.name}
              </Link>
              <p className="m-0 mt-0.5 text-xs text-dt-muted">
                {[i.color, i.variant].filter(Boolean).join(" · ")}
                {(i.color || i.variant) && " · "}
                {i.quantity} × {money(i.price)}
              </p>
            </div>
            <span className="text-sm font-semibold tabular-nums whitespace-nowrap">{money(i.total)}</span>
          </li>
        ))}
      </ul>
      <dl className="m-0 px-5 py-4 border-t border-dt-rule grid grid-cols-[1fr_auto] gap-y-1.5 text-sm">
        <dt className="text-dt-muted">Subtotal</dt>
        <dd className="m-0 text-right tabular-nums">{money(p.subtotal)}</dd>
        <dt className="text-dt-muted">Delivery{order.shipping_method ? ` (${order.shipping_method})` : ""}</dt>
        <dd className="m-0 text-right tabular-nums">{money(p.shipping)}</dd>
        {p.bundle_discount > 0 && (
          <>
            <dt className="text-dt-muted">Bundle saving</dt>
            <dd className="m-0 text-right tabular-nums">−{money(p.bundle_discount)}</dd>
          </>
        )}
        {p.discount > 0 && (
          <>
            <dt className="text-dt-muted">Discount{p.coupon ? ` · ${p.coupon}` : ""}</dt>
            <dd className="m-0 text-right tabular-nums">−{money(p.discount)}</dd>
          </>
        )}
        <dt className="font-semibold pt-2 mt-1 border-t border-dt-rule">Total</dt>
        <dd className="m-0 text-right font-semibold tabular-nums pt-2 mt-1 border-t border-dt-rule">{money(p.total)}</dd>
      </dl>
      <div className="px-5 py-3 border-t border-dt-rule flex items-center justify-between gap-3 text-sm">
        <span className="text-dt-muted">{p.method === "COD" || !p.method ? "Cash on delivery" : p.method}</span>
        <PaymentBadge status={p.status} />
      </div>
    </Card>
  );
}

export function PaymentBadge({ status }) {
  const paid = /complete|paid/i.test(status || "");
  return (
    <span className={cx("inline-flex items-center gap-1 text-xs font-semibold", paid ? "text-[oklch(42%_0.1_155)]" : "text-dt-muted")}>
      {paid && <Check size={13} aria-hidden="true" />}
      {paid ? "Paid" : status || "Unpaid"}
    </span>
  );
}

function CustomerCard({ order, waText, link }) {
  const c = order.customer;
  return (
    <Card title="Customer">
      <div className="flex flex-col gap-3.5 text-sm">
        <Row icon={User}>
          <span className="font-medium">{c.name}</span>
          <span className="block text-xs text-dt-muted">
            {order.account ? `Account: ${order.account.email}` : "Guest checkout"}
          </span>
        </Row>
        {c.phone && (
          <Row icon={Phone}>
            <span className="flex items-center justify-between gap-2">
              <a href={`tel:${c.phone}`} className={cx("tabular-nums hover:underline rounded-sm", focus)}>{c.phone}</a>
              <span className="flex items-center gap-1">
                <a href={`tel:${c.phone}`} aria-label="Call" title="Call" className={cx("inline-grid place-items-center w-8 h-8 rounded-lg ring-1 ring-inset ring-dt-rule hover:bg-dt-paper", focus)}>
                  <Phone size={14} aria-hidden="true" />
                </a>
                <a
                  href={whatsappLink(c.phone, waText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Send tracking link on WhatsApp"
                  title="Send tracking link on WhatsApp"
                  className={cx("inline-grid place-items-center w-8 h-8 rounded-lg ring-1 ring-inset ring-dt-rule hover:bg-dt-paper", focus)}
                >
                  <MessageCircle size={14} aria-hidden="true" />
                </a>
              </span>
            </span>
          </Row>
        )}
        {c.email && (
          <Row icon={Mail}>
            <a href={`mailto:${c.email}`} className={cx("hover:underline rounded-sm [overflow-wrap:anywhere]", focus)}>{c.email}</a>
          </Row>
        )}
        {(c.address || c.city) && (
          <Row icon={MapPin}>
            <span className="block [overflow-wrap:anywhere]">{[c.address, c.city].filter(Boolean).join(", ")}</span>
            <button
              type="button"
              onClick={() => copy([c.name, c.phone, c.address, c.city].filter(Boolean).join(", "), "Address")}
              className={cx("mt-1 flex w-fit items-center gap-1 text-xs font-medium text-dt-muted hover:text-dt-ink rounded-sm", focus)}
            >
              <Copy size={12} aria-hidden="true" /> Copy for delivery slip
            </button>
          </Row>
        )}
      </div>
      <div className="mt-4 pt-4 border-t border-dt-rule flex flex-col gap-2">
        <p className="m-0 text-xs font-medium text-dt-muted">Customer tracking page</p>
        <div className="flex gap-2">
          <Button size="sm" className="flex-1" onClick={() => copy(link, "Tracking link")}>
            <Link2 size={14} aria-hidden="true" /> Copy link
          </Button>
          <Button size="sm" as="a" href={`/tracking/${order.id}`} target="_blank" className="flex-1">
            <ExternalLink size={14} aria-hidden="true" /> Preview
          </Button>
        </div>
      </div>
    </Card>
  );
}

function Row({ icon: Icon, children }) {
  return (
    <div className="flex gap-3 min-w-0">
      <Icon size={16} aria-hidden="true" className="flex-none mt-0.5 text-dt-muted" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

function ActivityCard({ order, onApplied }) {
  const [note, setNote] = useState("");
  const [notify, setNotify] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    setBusy(true);
    try {
      onApplied(await addNote(order.id, { note, notify }), notify ? "Update sent to tracking page" : "Internal note added");
      setNote("");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card title="Activity">
      <form onSubmit={submit} className="rounded-lg ring-1 ring-inset ring-dt-rule focus-within:ring-dt-ink2 bg-dt-white">
        <label htmlFor={`note-${order.id}`} className="sr-only">Add a note</label>
        <textarea
          id={`note-${order.id}`}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === "Enter" && submit(e)}
          maxLength={255}
          rows={2}
          placeholder={notify ? "Write an update the customer will see…" : "Add an internal note for the team…"}
          className="block w-full px-3 pt-2.5 pb-1 bg-transparent text-sm resize-none placeholder:text-dt-muted focus:outline-none"
        />
        <div className="flex items-center justify-between gap-2 px-2 pb-2">
          <div role="radiogroup" aria-label="Who sees this note" className="inline-flex p-0.5 rounded-md bg-dt-paper2 text-xs font-medium">
            {[
              [false, "Internal", Lock],
              [true, "Customer", Send],
            ].map(([value, label, Icon]) => (
              <button
                key={label}
                type="button"
                role="radio"
                aria-checked={notify === value}
                onClick={() => setNotify(value)}
                className={cx("inline-flex items-center gap-1 h-7 px-2.5 rounded", notify === value ? "bg-dt-white shadow-sm text-dt-ink" : "text-dt-muted hover:text-dt-ink", focus)}
              >
                <Icon size={12} aria-hidden="true" /> {label}
              </button>
            ))}
          </div>
          <Button type="submit" size="sm" variant="dark" disabled={busy || !note.trim()}>
            {busy ? "Saving…" : "Add note"}
          </Button>
        </div>
      </form>

      <ol className="m-0 mt-5 p-0 list-none">
        {order.history.map((h, i) => {
          const isChange = i === order.history.length - 1 || order.history[i + 1].status !== h.status;
          return (
            <li key={h.id} className="relative flex gap-3 pb-5 last:pb-0">
              {i < order.history.length - 1 && <span aria-hidden="true" className="absolute left-[7px] top-5 bottom-0 w-px bg-dt-rule" />}
              <span
                aria-hidden="true"
                className={cx(
                  "relative flex-none mt-1 w-[15px] h-[15px] rounded-full ring-4 ring-dt-white",
                  isChange ? "bg-dt-ink" : "bg-dt-white ring-inset !ring-1 !ring-dt-rule"
                )}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="m-0 text-sm">
                    {i === order.history.length - 1 ? (
                      <span className="font-semibold">Order placed</span>
                    ) : isChange ? (
                      <>Moved to <span className="font-semibold">{h.status}</span></>
                    ) : (
                      <span className="font-medium">Note</span>
                    )}
                    {h.by && <span className="text-dt-muted"> by {h.by}</span>}
                  </p>
                  <time dateTime={h.at} title={when(h.at)} className="flex-none text-xs text-dt-muted tabular-nums">{ago(h.at)}</time>
                </div>
                {h.note && (
                  <p className={cx("m-0 mt-1.5 px-3 py-2 rounded-lg text-sm [overflow-wrap:anywhere]", h.visible_to_customer ? "bg-dt-paper" : "bg-[oklch(97%_0.03_90)]")}>
                    {h.note}
                  </p>
                )}
                {h.note && (
                  <p className="m-0 mt-1 inline-flex items-center gap-1 text-[11px] text-dt-muted">
                    {h.visible_to_customer ? <><Send size={11} aria-hidden="true" /> Shown to customer</> : <><Lock size={11} aria-hidden="true" /> Internal</>}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

function PanelSkeleton({ variant }) {
  const bar = "rounded-lg bg-dt-paper2 animate-pulse motion-reduce:animate-none";
  return (
    <div className={cx("flex flex-col gap-4", variant === "drawer" ? "p-6" : "")} aria-busy="true">
      <span className="sr-only" role="status">Loading order…</span>
      <div className={cx(bar, "h-7 w-48")} />
      <div className={cx(bar, "h-4 w-64")} />
      <div className={cx(bar, "h-36 !rounded-xl mt-2")} />
      <div className={cx(bar, "h-56 !rounded-xl")} />
    </div>
  );
}

