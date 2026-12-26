import fetchResult from "./fetchResult";

// Staff bundles API (shop/api/admin/bundles/). Every call needs a staff login.

const BASE = "shop/api/admin/bundles/";

async function call(path, options) {
  const res = await fetchResult(path, options);
  if (res.status === 204) return null;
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

export const listBundles = () => call(BASE);
export const getBundle = (id) => call(`${BASE}${id}/`);
export const createBundle = (body) => send("POST", BASE, body);
export const updateBundle = (id, body) => send("PATCH", `${BASE}${id}/`, body);
export const deleteBundle = (id) => call(`${BASE}${id}/`, { method: "DELETE" });
