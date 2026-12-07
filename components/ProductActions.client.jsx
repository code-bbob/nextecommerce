"use client";

import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ShoppingBag, Check, Minus, Plus, ShieldCheck, Gift, CircleAlert } from "lucide-react";

import CartSidebar from "@/components/cartSidebar";
import { cx, btn } from "@/components/home/tw";
import { addToCart, sendCartToServer } from "@/redux/cartSlice";
import { getLocalCart, setLocalCart } from "@/utils/localCart";
import { getCDNImageUrl } from "@/utils/imageUtils";

export default function ProductActions({ product, selectedColorId = null, onColorSelect }) {
  const dispatch = useDispatch();
  const isLoggedIn = useSelector((state) => state.access.isAuthenticated);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);

  // Derive unique color options from images (images have color id, color_name, hex)
  const colorOptions = useMemo(() => {
    if (!Array.isArray(product?.images)) return [];
    return Array.from(
      new Map(
        product.images
          .filter((img) => img?.color != null && img?.color_name)
          .map((img) => [
            img.color,
            { id: img.color, name: img.color_name, hex: img.hex },
          ])
      ).values()
    );
  }, [product?.images]);

  // Also support top-level colors array (ColorSerializer: id, name, hex)
  const colors = useMemo(() => {
    if (colorOptions.length > 0) return colorOptions;
    if (!Array.isArray(product?.colors)) return [];
    return product.colors.map((c) => ({ id: c.id, name: c.name, hex: c.hex }));
  }, [colorOptions, product?.colors]);

  const variants = useMemo(() => {
    if (!Array.isArray(product?.variants)) return [];
    return product.variants;
  }, [product?.variants]);

  const [selectedColor, setSelectedColor] = useState(() => {
    if (selectedColorId != null) {
      const matched = colors.find((c) => c.id === selectedColorId);
      if (matched) return matched;
    }
    return colors[0] ?? null;
  });
  const [selectedVariant, setSelectedVariant] = useState(() => variants[0] ?? null);

  useEffect(() => {
    if (!colors.length) return;
    if (selectedColorId == null) {
      setSelectedColor((prev) => prev ?? colors[0]);
      return;
    }
    const matched = colors.find((c) => c.id === selectedColorId);
    if (matched && selectedColor?.id !== matched.id) {
      setSelectedColor(matched);
    }
  }, [colors, selectedColorId, selectedColor?.id]);

  const displayPrice = useMemo(() => {
    const base = Number(product?.price) || 0;
    const extra = Number(selectedVariant?.additional_price) || 0;
    return base + extra;
  }, [product?.price, selectedVariant]);

  const handleAddToCart = useCallback(() => {
    if (!product?.product_id) return;
    if (!product.in_stock) return;

    // Build variant label e.g. "Black / 256GB"
    const parts = [selectedColor?.name, selectedVariant?.name].filter(Boolean);
    const variantStr = parts.length > 0 ? parts.join(" / ") : undefined;

    // Use the color-specific image if available, otherwise fallback
    const colorImage =
      selectedColor
        ? product.images?.find((img) => img.color === selectedColor.id)?.image
        : null;
    const imageUrl = getCDNImageUrl(colorImage || product?.images?.[0]?.image);

    const cartItem = {
      product_id: product.product_id,
      price: displayPrice,
      image: imageUrl,
      name: product.name,
      quantity,
      variant: variantStr,
      selected_color_id: selectedColor?.id ?? null,
      selected_color_name: selectedColor?.name ?? null,
      selected_variant_id: selectedVariant?.id ?? null,
      selected_variant_name: selectedVariant?.name ?? null,
    };

    dispatch(addToCart(cartItem));

    if (isLoggedIn) {
      dispatch(sendCartToServer(cartItem));
    } else {
      const localCart = getLocalCart();
      const existingIndex = localCart.findIndex((item) => (
        item.product_id === product.product_id
        && (item.selected_color_id ?? null) === (cartItem.selected_color_id ?? null)
        && (item.selected_variant_id ?? null) === (cartItem.selected_variant_id ?? null)
        && (item.variant ?? null) === (cartItem.variant ?? null)
        && Boolean(item.isAuctionPrice) === Boolean(cartItem.isAuctionPrice)
      ));
      if (existingIndex !== -1) {
        localCart[existingIndex].quantity += quantity;
      } else {
        localCart.push(cartItem);
      }
      setLocalCart(localCart);
    }

    setIsCartOpen(true);
  }, [dispatch, isLoggedIn, product, quantity, selectedColor, selectedVariant, displayPrice]);

  // What the price is compared against: the larger of the listed old price and the pre-deal price
  const comparePrice = Math.max(Number(product?.old_price) || 0, Number(product?.before_deal_price) || 0);
  const saving = comparePrice > displayPrice ? comparePrice - displayPrice : 0;
  const savingPct = saving ? Math.round((saving / comparePrice) * 100) : 0;
  const inStock = Boolean(product?.in_stock);

  // Facts from the product's own specification rows
  const attr = (re) => (product?.attributes || []).find((a) => a?.value && re.test(a?.attribute || ""))?.value;
  const warranty = attr(/warranty/i);
  const included = attr(/compliment|complement|in the box|included/i);

  // On phones a slim buy bar appears once the main button has scrolled out of view
  const mainCta = useRef(null);
  const [showBar, setShowBar] = useState(false);
  useEffect(() => {
    const el = mainCta.current;
    if (!el) return;
    // Shown once the button is wholly above the screen, however the page got there (scroll, fling or jump link)
    let frame = 0;
    const check = () => {
      frame = 0;
      setShowBar(el.getBoundingClientRect().bottom < 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const fmt = (n) => Number(n || 0).toLocaleString();
  const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2";
  const option = (selected) =>
    cx(
      "inline-flex items-center gap-2 min-h-11 px-4 rounded-full border text-dt-sm font-medium",
      "transition-[background-color,color,border-color] duration-200 ease-dt motion-reduce:transition-none",
      selected ? "bg-dt-black border-dt-black text-dt-onblack" : "bg-dt-white border-dt-rule text-dt-ink hover:border-dt-ink",
      focus
    );
  const addLabel = inStock ? "Add to cart" : "Out of stock";

  return (
    <>
      <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      <div className="flex flex-col gap-6 mt-6">
        {/* Price: updates live when the variant changes */}
        <div>
          <p className="m-0 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-albert font-light text-dt-figure leading-none tracking-[-0.03em] tabular-nums">
              Rs {fmt(displayPrice)}
            </span>
            {comparePrice > displayPrice && (
              <span className="text-dt-muted text-dt-md tabular-nums">
                MRP <s>Rs {fmt(comparePrice)}</s>
              </span>
            )}
          </p>
          {saving > 0 && (
            <p className="mt-2 mb-0 inline-flex items-center gap-2 text-dt-sm font-semibold">
              <span className="px-2.5 py-1 rounded-full bg-dt-orange text-dt-ink leading-none tabular-nums">{savingPct}% off</span>
              <span className="tabular-nums">You save Rs {fmt(saving)}</span>
            </p>
          )}
          <p className={cx("mt-3 mb-0 flex items-center gap-1.5 text-dt-sm font-medium", inStock ? "text-dt-ink" : "text-dt-muted")}>
            {inStock ? <Check size={16} aria-hidden="true" /> : <CircleAlert size={16} aria-hidden="true" />}
            {inStock ? "In stock" : "Out of stock"}
            {inStock && product?.stock != null && Number(product.stock) > 0 && (
              <span className="text-dt-muted font-normal">, {product.stock} available</span>
            )}
          </p>
        </div>

        {/* Colour */}
        {colors.length > 0 && (
          <fieldset className="m-0 p-0 border-0">
            <legend className="p-0 mb-3 text-dt-sm text-dt-ink2">
              Colour: <span className="font-semibold text-dt-ink">{selectedColor?.name}</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {colors.map((c) => {
                const isSelected = selectedColor?.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedColor(c);
                      if (onColorSelect) onColorSelect(c.id);
                    }}
                    className={option(isSelected)}
                  >
                    {c.hex && (
                      <span
                        aria-hidden="true"
                        className="w-5 h-5 rounded-full ring-1 ring-inset ring-[oklch(17.5%_0.01_255/0.2)] shrink-0"
                        style={{ background: c.hex }}
                      />
                    )}
                    {c.name}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {/* Variant / size */}
        {variants.length > 0 && (
          <fieldset className="m-0 p-0 border-0">
            <legend className="p-0 mb-3 text-dt-sm text-dt-ink2">
              Size: <span className="font-semibold text-dt-ink">{selectedVariant?.name}</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {variants.map((v) => {
                const isSelected = selectedVariant?.id === v.id;
                const extra = Number(v.additional_price);
                const priceTag = extra > 0 ? `+Rs ${fmt(extra)}` : extra < 0 ? `−Rs ${fmt(Math.abs(extra))}` : null;
                return (
                  <button key={v.id} type="button" aria-pressed={isSelected} onClick={() => setSelectedVariant(v)} className={option(isSelected)}>
                    {v.name}
                    {priceTag && <span className={cx("text-xs tabular-nums", isSelected ? "text-dt-onblackmuted" : "text-dt-muted")}>{priceTag}</span>}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {/* Quantity and the main action */}
        <div ref={mainCta}>
          <div className="flex gap-3 max-[400px]:flex-col">
            <div className="flex items-center h-14 rounded-full bg-dt-white ring-1 ring-dt-rule flex-none max-[400px]:self-start">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                className={cx("inline-grid place-items-center w-12 h-full rounded-l-full hover:bg-dt-paper2 disabled:text-dt-rule disabled:hover:bg-transparent", focus)}
                aria-label="Decrease quantity"
              >
                <Minus size={16} aria-hidden="true" />
              </button>
              <label className="contents">
                <span className="sr-only">Quantity</span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-10 h-full text-center bg-transparent border-0 text-base font-semibold tabular-nums focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  min={1}
                />
              </label>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className={cx("inline-grid place-items-center w-12 h-full rounded-r-full hover:bg-dt-paper2", focus)}
                aria-label="Increase quantity"
              >
                <Plus size={16} aria-hidden="true" />
              </button>
            </div>
            <button type="button" onClick={handleAddToCart} disabled={!inStock} className={cx(btn, "flex-1 !min-h-14 !text-base")}>
              {inStock && <ShoppingBag size={18} aria-hidden="true" />}
              {addLabel}
            </button>
          </div>
        </div>

        {/* What comes with it, from the product's own details */}
        {(warranty || included) && (
        <ul className="m-0 p-0 list-none flex flex-col gap-3 pt-6 border-t border-dt-rule text-dt-sm text-dt-ink2">
          {warranty && (
            <li className="flex gap-3">
              <ShieldCheck size={18} aria-hidden="true" className="flex-none text-dt-ink" />
              <span><span className="font-semibold text-dt-ink">Warranty:</span> {warranty}</span>
            </li>
          )}
          {included && (
            <li className="flex gap-3">
              <Gift size={18} aria-hidden="true" className="flex-none text-dt-ink" />
              <span><span className="font-semibold text-dt-ink">Comes with:</span> {included}</span>
            </li>
          )}
        </ul>
        )}
      </div>

      {/* Phones: the slim buy bar */}
      <div
        aria-hidden={!showBar}
        className={cx(
          "fixed inset-x-0 bottom-0 z-30 min-[1025px]:hidden px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]",
          "bg-[oklch(99.6%_0.002_250/0.92)] backdrop-blur-xl shadow-[0_-12px_32px_-20px_oklch(17.5%_0.01_255/0.35)] ring-1 ring-[oklch(17.5%_0.01_255/0.06)]",
          "transition-transform [transition-duration:240ms] ease-nav motion-reduce:transition-none",
          showBar ? "translate-y-0" : "translate-y-full"
        )}
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="m-0 text-dt-xs text-dt-muted truncate">{product?.name}</p>
            <p className="m-0 text-dt-lg font-semibold tabular-nums">Rs {fmt(displayPrice)}</p>
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!inStock}
            tabIndex={showBar ? 0 : -1}
            className={cx(btn, "!min-h-12")}
          >
            {inStock && <ShoppingBag size={16} aria-hidden="true" />}
            {addLabel}
          </button>
        </div>
      </div>
    </>
  );
}
