"use client";
import { ShoppingBag } from "lucide-react";
import { cx, btnDark, btnQuiet, btnCard } from "@/components/home/tw";

// A card's own action. It sits above the card's stretched link, so the card stays one click target
// for the product page while the button adds to the cart.
export default function AddToCart({ product, onAdd, quiet = false, className }) {
  const inStock = Boolean(product?.in_stock);
  return (
    <button
      type="button"
      className={cx(quiet ? btnQuiet : btnDark, btnCard, className)}
      onClick={() => onAdd(product)}
      disabled={!inStock}
      aria-label={inStock ? `Add ${product.name} to cart` : `${product.name} is out of stock`}
    >
      {inStock && <ShoppingBag size={16} aria-hidden="true" />}
      {inStock ? "Add to cart" : "Out of stock"}
    </button>
  );
}
