"use client";
import React from "react";
import { ShoppingBag } from "lucide-react";
import { useCart } from "../../context/CartContext";

const CartIcon = () => {
  const { getCartCount, toggleCart } = useCart();

  return (
    <button
      onClick={toggleCart}
      aria-label="View cart"
      className={`fixed bottom-4 right-4 z-40 p-3 md:bottom-6 md:right-6 md:p-4 bg-gradient-to-r from-stone-800 to-stone-900 text-white rounded-full shadow-xl md:shadow-2xl hover:shadow-3xl hover:scale-110 transition-all duration-300 group ${
        getCartCount() > 0 ? "" : "hidden md:block"
      }`}
    >
      {/* Phones: shown only when the cart has something in it (the top bar has a cart button too) */}
      <div className="relative">
        <ShoppingBag className="h-5 w-5 md:h-6 md:w-6" />
        {getCartCount() > 0 && (
          <span className="absolute -top-2 -right-2 px-2 py-1 bg-white text-stone-800 text-xs font-bold rounded-full min-w-[20px] flex items-center justify-center">
            {getCartCount()}
          </span>
        )}
      </div>
      <div className="absolute -top-10 right-0 bg-stone-700 text-white text-sm px-3 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
        View Cart
      </div>
    </button>
  );
};

export default CartIcon;
