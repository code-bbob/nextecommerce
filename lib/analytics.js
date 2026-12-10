// Google Analytics 4. Events are sent only in production builds, and never from the admin area.
// GA4's own "enhanced measurement" records page views, including client-side navigation.

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "G-ZNN75XR7PG";
export const analyticsEnabled = process.env.NODE_ENV === "production" && Boolean(GA_ID);

export function track(event, params = {}) {
  if (!analyticsEnabled || typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", event, params);
}

const num = (v) => Number(String(v ?? 0).replace(/[^0-9.]/g, "")) || 0;
const name = (v) => (v && typeof v === "object" ? v.name : v) || undefined;

/** A cart line or product in GA4's item shape */
export function gaItem(p, quantity) {
  return {
    item_id: String(p.product_id ?? p.id ?? ""),
    item_name: p.name || p.product_name,
    item_brand: name(p.brand) || p.brandName,
    item_category: name(p.category) || p.categoryName,
    item_variant: p.variant_name || p.variant || undefined,
    price: num(p.price),
    quantity: quantity ?? p.quantity ?? 1,
  };
}

export function itemsValue(items) {
  return items.reduce((sum, i) => sum + num(i.price) * (i.quantity || 1), 0);
}
