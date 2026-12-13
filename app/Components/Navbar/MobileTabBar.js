"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Store, MessageCircle, ShoppingBag, User } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { checkAuthStatus, AUTH_CHANGE_EVENT } from "../../lib/auth";
import { WHATSAPP_NUMBER } from "../../lib/storeConfig";

const tabClass =
  "flex h-full w-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium touch-manipulation transition-colors";

// Phones only: the app-style bar fixed to the bottom of the screen, in easy reach of the thumb.
// It replaces the floating WhatsApp and cart buttons on phones.
export default function MobileTabBar() {
  const pathname = usePathname() || "/";
  const { getCartCount, openCart } = useCart();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const refresh = () => setIsLoggedIn(!!checkAuthStatus());
    refresh();
    window.addEventListener(AUTH_CHANGE_EVENT, refresh);
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, refresh);
  }, []);

  // Product pages show their own "Add to cart" bar here; checkout has its own buttons
  if (pathname.startsWith("/products/") || pathname.startsWith("/checkout")) {
    return null;
  }

  const count = getCartCount();
  const isActive = (paths) => paths.some((p) => (p === "/" ? pathname === "/" : pathname.startsWith(p)));
  const color = (active) => (active ? "text-emerald-800" : "text-stone-500 active:text-stone-800");

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-[999] border-t border-stone-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur-md md:hidden"
    >
      <ul className="grid h-16 grid-cols-5">
        <li>
          <Link href="/" className={`${tabClass} ${color(isActive(["/"]))}`} aria-current={isActive(["/"]) ? "page" : undefined}>
            <Home size={22} strokeWidth={isActive(["/"]) ? 2.4 : 1.8} aria-hidden="true" />
            Home
          </Link>
        </li>
        <li>
          <Link
            href="/allproducts"
            className={`${tabClass} ${color(isActive(["/allproducts", "/collections"]))}`}
            aria-current={isActive(["/allproducts", "/collections"]) ? "page" : undefined}
          >
            <Store size={22} strokeWidth={isActive(["/allproducts", "/collections"]) ? 2.4 : 1.8} aria-hidden="true" />
            Shop
          </Link>
        </li>
        <li>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`${tabClass} text-stone-500`}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#25D366] text-white">
              <MessageCircle size={16} strokeWidth={2.2} aria-hidden="true" />
            </span>
            WhatsApp
          </a>
        </li>
        <li>
          <button type="button" onClick={openCart} className={`${tabClass} ${color(false)}`} aria-label={`Cart, ${count} items`}>
            <span className="relative">
              <ShoppingBag size={22} strokeWidth={1.8} aria-hidden="true" />
              {count > 0 && (
                <span className="absolute -right-2.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                  {count}
                </span>
              )}
            </span>
            Cart
          </button>
        </li>
        <li>
          <Link
            href={isLoggedIn ? "/Account" : "/login"}
            className={`${tabClass} ${color(isActive(["/Account", "/login"]))}`}
            aria-current={isActive(["/Account", "/login"]) ? "page" : undefined}
          >
            <User size={22} strokeWidth={isActive(["/Account", "/login"]) ? 2.4 : 1.8} aria-hidden="true" />
            {isLoggedIn ? "Account" : "Sign in"}
          </Link>
        </li>
      </ul>
    </nav>
  );
}
