import fetchResult from "./fetchResult";

// Order tracking against the backend's cart/api/tracking/ endpoints.

async function call(path, options) {
  const res = await fetchResult(path, options);
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(data?.detail || "Something went wrong. Please try again.");
    error.status = res.status;
    error.field = data?.field;
    throw error;
  }
  return data;
}

const post = (path, body) =>
  call(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export const fetchTracking = (orderId) => call(`cart/api/tracking/${encodeURIComponent(orderId)}/`);

// The short number on the receipt plus the phone used at checkout -> { id, number }
export const lookupOrder = (orderNumber, phone) => post("cart/api/tracking/lookup/", { order_number: orderNumber, phone });

export const cancelOrder = (orderId, { phone, reason }) =>
  post(`cart/api/tracking/${encodeURIComponent(orderId)}/cancel/`, { phone, reason });

export const fetchMyOrders = () => call("cart/api/tracking/mine/");

// Orders tracked on this device, so a guest can get back to them without the order number
const RECENT_KEY = "dt-recent-orders";
const RECENT_MAX = 5;

export function getRecentOrders() {
  if (typeof window === "undefined") return [];
  try {
    const list = JSON.parse(window.localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(list) ? list.filter((o) => o && o.id) : [];
  } catch {
    return [];
  }
}

export function rememberOrder({ id, number, headline, state }) {
  if (typeof window === "undefined" || !id) return;
  try {
    const rest = getRecentOrders().filter((o) => o.id !== id);
    const entry = { id, number: number || String(id).replace(/-/g, "").slice(0, 8).toUpperCase(), headline, state, seenAt: Date.now() };
    window.localStorage.setItem(RECENT_KEY, JSON.stringify([entry, ...rest].slice(0, RECENT_MAX)));
  } catch {
    // Storage full or blocked: tracking still works, the shortcut just isn't saved
  }
}

export function forgetOrder(id) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(getRecentOrders().filter((o) => o.id !== id)));
  } catch {}
}
