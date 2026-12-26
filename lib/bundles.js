import publicFetch from "@/utils/publicFetch";

// Bundles change rarely; prices inside them are re-read every few minutes so a saving shown is a saving given
const REVALIDATE = 300;

export async function getBundles() {
  try {
    const res = await publicFetch("shop/api/bundles/", { next: { revalidate: REVALIDATE } });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function getBundle(slug) {
  try {
    const res = await publicFetch(`shop/api/bundles/${encodeURIComponent(slug)}/`, { next: { revalidate: REVALIDATE } });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Bundle ${slug}: ${res.status}`);
    return await res.json();
  } catch (e) {
    console.error(e);
    return null;
  }
}

export const rs = (n) => `Rs ${Number(n || 0).toLocaleString("en-IN")}`;
