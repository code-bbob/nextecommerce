import fetchResult from "./fetchResult";

// Staff orders API (cart/api/admin/orders/). Every call needs a staff login.

async function call(path, options) {
  const res = await fetchResult(path, options);
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(data?.detail || `Request failed (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return data;
}

const send = (method, path, body) =>
  call(path, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export function listOrders({ stage, q, range, sort, page, pageSize } = {}) {
  const params = new URLSearchParams();
  if (stage && stage !== "all") params.set("stage", stage);
  if (q) params.set("q", q);
  if (range && range !== "all") params.set("range", range);
  if (sort) params.set("sort", sort);
  if (page) params.set("page", String(page));
  if (pageSize) params.set("page_size", String(pageSize));
  return call(`cart/api/admin/orders/?${params}`);
}

export const getSummary = () => call("cart/api/admin/orders/summary/");
export const getOrder = (id) => call(`cart/api/admin/orders/${id}/`);
export const moveOrder = (id, { status, note, notify = true }) => send("PATCH", `cart/api/admin/orders/${id}/`, { status, note, notify });
export const addNote = (id, { note, notify }) => send("POST", `cart/api/admin/orders/${id}/updates/`, { note, notify });
export const bulkMove = (ids, { status, note, notify = true }) => send("POST", "cart/api/admin/orders/bulk/", { ids, status, note, notify });
export const getDashboard = () => call("cart/api/admin/dashboard/");
