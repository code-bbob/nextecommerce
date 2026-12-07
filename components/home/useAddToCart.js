"use client";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, sendCartToServer } from "@/redux/cartSlice";
import { getLocalCart, setLocalCart } from "@/utils/localCart";

// The homepage's one add-to-cart path, the same logic the deals board has always used:
// Redux first, then the server cart when signed in, or the local cart when not.
export default function useAddToCart() {
  const dispatch = useDispatch();
  const isLoggedIn = useSelector((s) => s.access?.isAuthenticated);
  const [cartOpen, setCartOpen] = useState(false);

  // Pass { open: false } to add several items and open the cart once yourself
  const add = (p, { open = true } = {}) => {
    if (!p || !p.in_stock) return;
    const cartItem = { product_id: p.id, price: p.price, image: p.image, name: p.name, quantity: 1 };
    dispatch(addToCart(cartItem));
    if (isLoggedIn) {
      dispatch(sendCartToServer(cartItem));
    } else {
      const local = getLocalCart();
      const i = local.findIndex((it) => it.product_id === cartItem.product_id);
      if (i !== -1) local[i].quantity += 1;
      else local.push(cartItem);
      setLocalCart(local);
    }
    if (open) setCartOpen(true);
  };

  return { add, cartOpen, setCartOpen };
}
