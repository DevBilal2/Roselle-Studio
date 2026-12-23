"use client";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { useCart } from "@/app/context/CartContext";

// The small "Add to cart" under a product card. After a click it says
// "Added" with a tick for a moment and the cart slides open.
export default function AddToCartMini({ product }) {
  const { addToCart, openCart } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  if (!product?.inStock) {
    return <p className="mt-3 text-xs uppercase tracking-[0.16em] text-stone-500">Sold out</p>;
  }

  const onClick = () => {
    addToCart(product, 1);
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 2000);
    openCart();
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-live="polite"
      className={`mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-full border px-5 text-[11px] uppercase tracking-[0.16em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 ${
        added
          ? "border-forest-800 bg-forest-800 text-shell"
          : "border-forest-800/50 text-forest-800 hover:border-forest-800 hover:bg-forest-800 hover:text-shell"
      }`}
    >
      {added && <Check size={14} aria-hidden="true" />}
      {added ? "Added" : "Add to cart"}
    </button>
  );
}
