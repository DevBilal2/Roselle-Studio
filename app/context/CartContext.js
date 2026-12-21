"use client";
import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from "react";

const CartContext = createContext();

/** Last part of a Shopify id: gid://shopify/Product/123 -> "123". */
function numericId(id) {
  if (!id) return "";
  const text = String(id);
  return text.includes("/") ? text.split("/").pop() : text;
}

/** The key of one cart line: product, colour, size, and gifts inside or not. */
function cartLineId(productId, color = "", size = "", giftsInside = false) {
  return [numericId(productId), color || "", size || "", giftsInside ? "gifts" : ""].join("|");
}

/** A line's key. Carts saved before line keys existed get theirs worked out. */
export function lineKey(item) {
  return item.lineId || cartLineId(item.id, item.color, item.size, item.giftsInside);
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  // False until the saved cart has been read. Until then an empty cart only
  // means "not read yet", so pages must not treat it as a real empty cart.
  const [cartLoaded, setCartLoaded] = useState(false);
  const hasLoadedFromStorage = useRef(false);

  // Load cart from localStorage on mount - defer to avoid blocking
  useEffect(() => {
    const loadCart = () => {
      try {
        const savedCart = localStorage.getItem("flowerShopCart");
        if (savedCart) {
          const parsed = JSON.parse(savedCart);
          setCartItems(Array.isArray(parsed) ? parsed : []);
        }
        hasLoadedFromStorage.current = true;
      } catch (error) {
        console.error("Error loading cart:", error);
        hasLoadedFromStorage.current = true;
      }
      setCartLoaded(true);
    };

    if (typeof window !== "undefined") {
      if ("requestIdleCallback" in window) {
        requestIdleCallback(loadCart, { timeout: 2000 });
      } else {
        setTimeout(loadCart, 0);
      }
    }
  }, []);

  // Save cart to localStorage on change - skip until we've loaded so we don't overwrite with []
  useEffect(() => {
    if (!hasLoadedFromStorage.current) return;
    if (cartItems.length === 0) {
      try {
        localStorage.removeItem("flowerShopCart");
      } catch (e) {}
      return;
    }

    const saveCart = () => {
      try {
        localStorage.setItem("flowerShopCart", JSON.stringify(cartItems));
      } catch (error) {
        console.error("Error saving cart:", error);
      }
    };

    let timeoutId;
    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      // Use requestIdleCallback for better mobile performance
      const idleId = requestIdleCallback(saveCart, { timeout: 1000 });
      return () => cancelIdleCallback(idleId);
    } else {
      // Fallback: debounce with longer timeout for mobile
      timeoutId = setTimeout(saveCart, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [cartItems]);
  const extractShopifyId = (id) => {
    if (!id) return null;
    // Handle both formats: gid://shopify/Product/8696221532298 or just 8696221532298
    if (typeof id === "string" && id.includes("/")) {
      const parts = id.split("/");
      return parts[parts.length - 1]; // Get last part: 8696221532298
    }
    return String(id); // Return as string for consistency
  };

  // gift: { inside: true, note: "..." } when the customer asked for gifts
  // inside a gift basket; null otherwise. A basket with gifts and the same
  // basket without are separate lines.
  const addToCart = useCallback((product, quantity = 1, color = "", size = "", gift = null) => {
    // Extract the numeric ID for comparison
    const productId = extractShopifyId(product.id);
    const giftsInside = Boolean(gift?.inside);
    const giftNote = giftsInside ? String(gift?.note || "").trim() : "";
    const lineId = cartLineId(productId, color, size, giftsInside);

    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => lineKey(item) === lineId);

      if (existingItem) {
        return prevItems.map((item) => {
          if (lineKey(item) !== lineId) return item;
          // Same basket with gifts added again: keep both notes
          const notes = [item.giftNote, giftNote].filter(Boolean);
          const joined = [...new Set(notes)].join(" / ");
          return {
            ...item,
            lineId,
            quantity: item.quantity + quantity,
            ...(giftsInside ? { giftNote: joined } : {}),
          };
        });
      } else {
        return [
          ...prevItems,
          {
            lineId,
            giftsInside,
            giftNote,
            // Store the ORIGINAL GraphQL ID
            id: product.id, // Keep original: "gid://shopify/Product/8696221532298"
            variantId: product.variantId || product.productData?.variantId || null,
            name: product.Heading || product.title || product.name,
            price:
              typeof product.price === "string"
                ? parseFloat(product.price.replace(/[^0-9.]/g, ""))
                : Number(product.price) || 0,
            quantity: quantity,
            color,
            size,
            image: product.image || product.images?.[0],
            productData: product,
          },
        ];
      }
    });
  }, []);

  // Both take a line's key (lineKey(item)), so a basket with gifts and the
  // same basket without can be changed one at a time.
  const removeFromCart = useCallback((key) => {
    setCartItems((prevItems) => prevItems.filter((item) => lineKey(item) !== key));
  }, []);

  const updateQuantity = useCallback((key, newQuantity) => {
    if (newQuantity < 1) {
      setCartItems((prevItems) => prevItems.filter((item) => lineKey(item) !== key));
      return;
    }
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        lineKey(item) === key ? { ...item, quantity: newQuantity } : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const getCartTotal = useCallback(() => {
    return cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  }, [cartItems]);

  const getCartCount = useCallback(() => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  }, [cartItems]);

  const openCart = React.useCallback(() => setIsCartOpen(true), []);
  const closeCart = React.useCallback(() => setIsCartOpen(false), []);
  const toggleCart = React.useCallback(() => setIsCartOpen(prev => !prev), []);

  // Memoize context value to prevent unnecessary re-renders
  const contextValue = useMemo(
    () => ({
      cartItems,
      cartLoaded,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getCartTotal,
      getCartCount,
      isCartOpen,
      openCart,
      closeCart,
      toggleCart,
    }),
    [cartItems, cartLoaded, isCartOpen, addToCart, removeFromCart, updateQuantity, clearCart, getCartTotal, getCartCount, openCart, closeCart, toggleCart]
  );

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
