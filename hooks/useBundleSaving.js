"use client";
import { useEffect, useState } from "react";
import publicFetch from "@/utils/publicFetch";

// The bundle saving the server will give this cart at checkout: { saving, bundles: [{ slug, name, sets, saving }] }.
// Asked of the server rather than worked out here, so the figure shown is the figure charged.
export default function useBundleSaving(items) {
  const [quote, setQuote] = useState({ saving: 0, bundles: [] });
  const key = JSON.stringify(
    (items || []).map((i) => [i.product_id, Number(i.quantity) || 0, Boolean(i.isAuctionPrice)])
  );

  useEffect(() => {
    const lines = JSON.parse(key);
    if (!lines.length) {
      setQuote({ saving: 0, bundles: [] });
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await publicFetch("shop/api/bundles/quote/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: lines.map(([product_id, quantity, isAuctionPrice]) => ({ product_id, quantity, isAuctionPrice })) }),
          signal: ctrl.signal,
        });
        if (res.ok) setQuote(await res.json());
      } catch {
        // No quote, no saving shown; checkout still applies whatever the cart earns
      }
    }, 250);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [key]);

  return quote;
}
