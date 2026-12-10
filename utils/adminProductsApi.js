import fetchResult from "./fetchResult";

// Staff products API (shop/api/admin/products/). Every call needs a staff login.

const BASE = "shop/api/admin/products/";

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

const id = (productId) => encodeURIComponent(productId);

export function listProducts({ q, category, brand, stock, incomplete, sort, page } = {}) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (category) params.set("category", category);
  if (brand) params.set("brand", brand);
  if (stock) params.set("stock", stock);
  if (incomplete) params.set("incomplete", "1");
  if (sort) params.set("sort", sort);
  if (page > 1) params.set("page", String(page));
  return call(`${BASE}?${params}`);
}

export const getOptions = () => call(`${BASE}options/`);
export const getProduct = (productId) => call(`${BASE}${id(productId)}/`);
export const createProduct = (body) => send("POST", BASE, body);
export const updateProduct = (productId, body) => send("PATCH", `${BASE}${id(productId)}/`, body);
export const deleteProduct = (productId) => call(`${BASE}${id(productId)}/`, { method: "DELETE" });
export const duplicateProduct = (productId, name) => send("POST", `${BASE}${id(productId)}/duplicate/`, { name });
export const bulkUpdate = (updates) => send("POST", `${BASE}bulk/`, { updates });

// One photo per request, so each can show its own progress and failure
export function uploadImage(productId, file, color) {
  const form = new FormData();
  form.append("images", file);
  if (color) form.append("color", String(color));
  return call(`${BASE}${id(productId)}/images/`, { method: "POST", body: form });
}
export const arrangeImages = (productId, images) => send("PUT", `${BASE}${id(productId)}/images/`, { images });
export const deleteImage = (productId, imageId) => call(`${BASE}${id(productId)}/images/${imageId}/`, { method: "DELETE" });
