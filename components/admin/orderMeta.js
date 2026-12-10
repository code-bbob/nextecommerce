import dayjs from "dayjs";

// How the dashboard names and colours each stage of an order's life.
// Stages group statuses into queues of work; the customer's tracking page reads the same statuses.

export const STAGES = [
  { key: "new", label: "New", hint: "Call the customer and confirm" },
  { key: "confirmed", label: "To dispatch", hint: "Pack and hand to delivery" },
  { key: "dispatched", label: "Dispatched", hint: "With the delivery team" },
  { key: "out_for_delivery", label: "Out for delivery", hint: "Rider is on the way" },
  { key: "delivered", label: "Delivered", hint: "Done and paid" },
  { key: "closed", label: "Cancelled & returned", hint: "Closed without a sale" },
];

export const STAGE_OF_STATUS = {
  Pending: "new",
  Placed: "new",
  Confirmed: "confirmed",
  Dispatched: "dispatched",
  "Out for delivery": "out_for_delivery",
  Delivered: "delivered",
  Cleared: "delivered",
  Cancelled: "closed",
  Returned: "closed",
};

// The statuses staff choose from, in pipeline order. "Pending" and "Cleared" are legacy values kept readable.
export const STATUS_OPTIONS = ["Placed", "Confirmed", "Dispatched", "Out for delivery", "Delivered", "Cancelled", "Returned"];

// What each status means on the customer's tracking page
export const CUSTOMER_SEES = {
  Pending: "Order received",
  Placed: "Order placed: we'll call to confirm",
  Confirmed: "Confirmed and being packed",
  Dispatched: "On its way",
  "Out for delivery": "Out for delivery: keep your phone close",
  Delivered: "Delivered",
  Cleared: "Delivered",
  Cancelled: "Cancelled",
  Returned: "Returned",
};

export const TONE = {
  new: { bg: "bg-[oklch(95.5%_0.05_70)]", fg: "text-[oklch(46%_0.12_55)]", dot: "bg-[oklch(70%_0.17_55)]" },
  confirmed: { bg: "bg-[oklch(95.5%_0.03_250)]", fg: "text-[oklch(45%_0.14_255)]", dot: "bg-[oklch(58%_0.17_255)]" },
  dispatched: { bg: "bg-[oklch(95.5%_0.035_300)]", fg: "text-[oklch(45%_0.15_300)]", dot: "bg-[oklch(58%_0.18_300)]" },
  out_for_delivery: { bg: "bg-[oklch(95.5%_0.04_195)]", fg: "text-[oklch(42%_0.08_200)]", dot: "bg-[oklch(62%_0.11_195)]" },
  delivered: { bg: "bg-[oklch(95.5%_0.045_155)]", fg: "text-[oklch(40%_0.1_155)]", dot: "bg-[oklch(62%_0.15_155)]" },
  closed: { bg: "bg-[oklch(95.5%_0.02_27)]", fg: "text-[oklch(48%_0.14_27)]", dot: "bg-[oklch(60%_0.17_27)]" },
};

export const toneOf = (status) => TONE[STAGE_OF_STATUS[status] || "new"];

export const money = (n) => `Rs ${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

export function moneyShort(n) {
  const v = Number(n || 0);
  if (v >= 1e7) return `Rs ${(v / 1e7).toFixed(v >= 1e8 ? 0 : 1)}Cr`;
  if (v >= 1e5) return `Rs ${(v / 1e5).toFixed(v >= 1e6 ? 0 : 1)}L`;
  if (v >= 1e3) return `Rs ${(v / 1e3).toFixed(v >= 1e4 ? 0 : 1)}K`;
  return `Rs ${v}`;
}

export function ago(d, now = Date.now()) {
  if (!d) return "";
  const s = Math.max(0, Math.round((now - new Date(d).getTime()) / 1000));
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 7) return `${days}d ago`;
  return dayjs(d).format("MMM D");
}

export const when = (d) => (d ? dayjs(d).format("MMM D, h:mm A") : "");
export const whenLong = (d) => (d ? dayjs(d).format("ddd, MMM D YYYY · h:mm A") : "");

// Hours an order has waited; drives the "waiting" warning on new orders
export const hoursSince = (d, now = Date.now()) => (d ? (now - new Date(d).getTime()) / 36e5 : 0);

export const trackingUrl = (id) => (typeof window === "undefined" ? `/tracking/${id}` : `${window.location.origin}/tracking/${id}`);

export function whatsappLink(phone, text) {
  let p = String(phone || "").replace(/\D/g, "");
  if (p.length === 10) p = `977${p}`;
  return `https://wa.me/${p}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
