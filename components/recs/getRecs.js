import publicFetch from "@/utils/publicFetch";
import { getCDNImageUrl } from "@/utils/imageUtils";

// What tends to go with what, by the store's own category names
const PAIRS = {
  laptop: ["mouse", "keyboard", "headphone", "accessories", "monitor"],
  smartphone: ["headphone", "smartwatch", "accessories", "gadgets"],
  pad: ["accessories", "headphone", "keyboard"],
  desktop: ["monitor", "keyboard", "mouse", "headphone"],
  "custom pc": ["monitor", "keyboard", "mouse", "headphone"],
  monitor: ["keyboard", "mouse", "accessories"],
  keyboard: ["mouse", "headphone", "monitor"],
  mouse: ["keyboard", "headphone", "accessories"],
  headphone: ["accessories", "gadgets", "smartwatch"],
  smartwatch: ["headphone", "accessories", "gadgets"],
  printer: ["accessories", "gadgets"],
  scanner: ["accessories", "printer"],
  gadgets: ["accessories", "headphone"],
  accessories: ["gadgets", "headphone"],
  security: ["accessories", "gadgets"],
};

async function list(path) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await publicFetch(path, { next: { revalidate: 1800 }, signal: controller.signal });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.results) ? data.results : Array.isArray(data) ? data : [];
  } catch {
    return [];
  } finally {
    clearTimeout(t);
  }
}

// Listings of the same model often differ only after the first few words
const modelKey = (name) => (name || "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 28);

// Only what the store says it can sell today, one of each, never the product being viewed
function clean(items, exclude) {
  const seen = new Set(exclude);
  const out = [];
  for (const p of items) {
    if (!p?.product_id || !p.in_stock || seen.has(p.product_id)) continue;
    const nameKey = modelKey(p.name);
    if (seen.has(nameKey)) continue;
    seen.add(p.product_id);
    seen.add(nameKey);
    out.push({
      id: p.product_id,
      name: p.name,
      price: Number(p.price) || 0,
      oldPrice: Number(p.old_price) || 0,
      image: getCDNImageUrl(p.images?.[0]?.image) || "/placeholder.svg",
      in_stock: true,
      rating: Number(p.ratings?.stats?.avg_rating) || 0,
      category: p.category || "",
    });
  }
  return out;
}

export async function getRecommendations(product) {
  const category = (product?.category || "").trim();
  const price = Number(product?.price) || 0;
  if (!category || !price) return { pairs: [], stepUp: [], similar: [] };

  const cat = encodeURIComponent(category.toLowerCase());
  const exclude = [product.product_id, modelKey(product.name)];
  const pairCats = PAIRS[category.toLowerCase()] || ["accessories"];

  const [similarRaw, stepRaw, ...pairLists] = await Promise.all([
    list(`shop/api/catsearch/${cat}/?min_price=${Math.round(price * 0.75)}&max_price=${Math.round(price * 1.25)}&page_size=40`),
    list(`shop/api/catsearch/${cat}/?min_price=${Math.round(price * 1.08)}&max_price=${Math.round(price * 1.5)}&ordering=price&page_size=40`),
    ...pairCats.map((c) => list(`shop/api/catsearch/${encodeURIComponent(c)}/?page_size=12&max_price=${Math.max(2000, Math.round(price * 0.6))}`)),
  ]);

  const stepUp = clean(stepRaw, exclude).slice(0, 3);
  const similar = clean(similarRaw, [...exclude, ...stepUp.map((p) => p.id)]).slice(0, 10);

  // One from each paired category in turn, so the set is varied
  const pools = pairLists.map((l) => clean(l, exclude));
  const pairs = [];
  const used = new Set();
  for (let round = 0; round < 3 && pairs.length < 4; round++) {
    for (const pool of pools) {
      const pick = pool.find((p) => !used.has(p.id));
      if (pick && pairs.length < 4) {
        used.add(pick.id);
        pairs.push(pick);
      }
    }
  }

  return { pairs, stepUp, similar };
}
