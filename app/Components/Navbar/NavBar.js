// app/Components/NavBar.jsx
"use client";

import { Fragment, useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import MobileMenu from "./MobileMenu";
import CartButton from "./CartButton";
import FeaturedProductsDropdown from "../FeaturedProductDropdown";
import Link from "next/link";
import Image from "next/image";
import { checkAuthStatus, AUTH_CHANGE_EVENT } from "../../lib/auth";
import {
  Home,
  Info,
  ShoppingBag,
  BookOpen,
  Mail,
  User,
  Search,
  Star,
  X,
} from "lucide-react";

const navLinks = [
  { name: "Home", href: "/", icon: Home },
  { name: "Blogs", href: "/blogpage", icon: BookOpen },
  { name: "Contact Us", href: "/contact", icon: Mail },
];

export default function NavBar({ className, ulClassName }) {
  const [mounted, setMounted] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  // Phones: the search box opens under the top bar from the magnifier button
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef(null);
  const pathname = usePathname();
  useEffect(() => setSearchOpen(false), [pathname]);
  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);
  useEffect(() => {
    setMounted(true);
    const refresh = () => setIsLoggedIn(!!checkAuthStatus());
    refresh();
    // Redraw the account link when someone signs in or out on this page.
    window.addEventListener(AUTH_CHANGE_EVENT, refresh);
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, refresh);
  }, []);

  // Use static values until after mount to avoid server/client hydration mismatch
  const accountHref = mounted && isLoggedIn ? "/Account" : "/login";
  const accountTitle = mounted && isLoggedIn ? "My account" : "Sign in";

  return (
    <nav
      className={`sticky top-0 md:relative z-[1000] px-3 sm:px-5 lg:px-8 xl:px-[8%] py-1.5 md:py-4 flex flex-col items-center transition-all duration-300 ease-in-out w-full 
        bg-shell/95 backdrop-blur-sm border-b border-stone-200/60 ${className}`}
    >
      {/* Top Row: Mobile Menu (left) + Logo (center) + Cart/Account (right) */}
      <div className="w-full flex min-w-0 items-center justify-between gap-2">
        {/* Mobile Menu Button - Left */}
        <div className="shrink-0 md:hidden">
          <MobileMenu navLinks={navLinks} theme="light" />
        </div>

        {/* Logo — truncate on narrow screens */}
        <div className="flex min-w-0 flex-1 justify-center md:flex-none md:justify-start" suppressHydrationWarning>
          <Link
            href="/"
            className="flex max-w-full min-w-0 items-center gap-2 font-serif text-xl font-medium text-forest-800 md:text-2xl lg:mr-8 lg:text-[1.7rem]"
          >
            <Image
              src="/image.png"
              alt="Rosélle Studio"
              width={40}
              height={40}
              className="h-9 w-9 shrink-0 object-contain sm:h-10 sm:w-10"
            />
            <span className="truncate">Rosélle Studio</span>
          </Link>
        </div>

        {/* Desktop Search Bar - In the middle */}
        <div className="mx-4 hidden min-w-0 max-w-xl flex-1 lg:flex xl:mx-8">
          <form action="/allproducts" method="GET" className="relative w-full">
            <input
              type="search"
              name="search"
              placeholder="Search flowers, bouquets..."
              className="w-full px-5 py-2.5 pl-12 text-stone-700 bg-white/80 backdrop-blur-sm border border-stone-300 rounded-full focus:outline-none focus:ring-2 focus:ring-stone-400 focus:border-transparent transition-all text-sm"
            />
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
              <Search size={18} className="text-green-700" aria-hidden="true" />
            </div>
            <button
              type="submit"
              aria-label="Search for products"
              className="absolute right-1.5 top-1/2 transform -translate-y-1/2 px-3 py-1.5 bg-green-800 text-white rounded-full hover:bg-green-700 transition-colors text-xs font-medium"
            >
              Search
            </button>
          </form>
        </div>

        {/* Phones: search button (cart and account live in the bottom tab bar) */}
        <button
          type="button"
          onClick={() => setSearchOpen((open) => !open)}
          aria-label={searchOpen ? "Close search" : "Search products"}
          aria-expanded={searchOpen}
          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full p-2 text-green-800 touch-manipulation active:bg-stone-200/50 md:hidden"
        >
          {searchOpen ? <X size={22} aria-hidden="true" /> : <Search size={22} aria-hidden="true" />}
        </button>

        {/* Right Icons (tablets and computers) */}
        <div className="hidden shrink-0 items-center gap-2 sm:gap-3 md:flex">
          <CartButton className="text-rose-600 hover:text-rose-800 hover:scale-105 transition-all" />
          <Link
            href={accountHref}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-full p-2 touch-manipulation transition-colors hover:bg-stone-200/40 hover:scale-105"
            title={accountTitle}
            aria-label={accountTitle}
          >
            <User size={20} className="text-green-700" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Phones: search box */}
      {searchOpen && (
        <form action="/allproducts" method="GET" role="search" className="w-full pb-2 pt-1 md:hidden">
          <div className="relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="search"
              name="search"
              enterKeyHint="search"
              placeholder="Search flowers, bouquets..."
              aria-label="Search products"
              className="w-full rounded-full border border-stone-200 bg-white py-3 pl-11 pr-4 text-base text-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-700/40"
            />
          </div>
        </form>
      )}

      {/* Desktop Navigation Row - Centered with icons on right */}
      <div className="w-full hidden md:flex items-center justify-center mt-4">
        <ul className="flex items-center gap-10  lg:ml-24 md:ml-10  ">
          {navLinks.map((link, index) => {
            const Icon = link.icon;
            const isExternal =
              link.href.startsWith("http") || link.href.startsWith("mailto:");
            const isHash = link.href.startsWith("#");

            return (
              <Fragment key={link.name}>
              <li className="flex items-center">
                {isExternal || isHash ? (
                  <a
                    href={link.href}
                    className="no-underline whitespace-nowrap text-green-800 hover:text-green-700 transition-all duration-300 flex items-center gap-1.5 group"
                  >
                    <span className="relative after:content-[''] after:absolute after:left-0 after:-bottom-0.5 after:h-[1px] after:w-0 after:bg-green-600 after:transition-all after:duration-300 group-hover:after:w-full">
                      {link.name}
                    </span>
                    <Icon
                      size={15}
                      className="text-green-700 group-hover:text-green-600 transition-all group-hover:translate-x-0.5"
                    />
                  </a>
                ) : (
                  <Link
                    href={link.href}
                    className="no-underline whitespace-nowrap text-green-800 hover:text-green-700 transition-all duration-300 flex items-center gap-1.5 group"
                  >
                    <span className="relative after:content-[''] after:absolute after:left-0 after:-bottom-0.5 after:h-[1px] after:w-0 after:bg-green-600 after:transition-all after:duration-300 group-hover:after:w-full">
                      {link.name}
                    </span>
                    <Icon
                      size={15}
                      className="text-green-700 group-hover:text-green-600 transition-all group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                )}
              </li>
              {/* The Shop menu comes right after Home */}
              {index === 0 && (
                <li className="flex items-center">
                  <FeaturedProductsDropdown />
                </li>
              )}
              </Fragment>
            );
          })}

         
        </ul>
      </div>

      {/* Mobile Bottom Navigation - Simple links */}
      {/* <div className="lg:hidden w-full mt-3">
        <div className="flex items-center justify-center gap-5 overflow-x-auto pb-1">
          {navLinks.slice(0, 4).map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.name}
                href={link.href}
                className="no-underline whitespace-nowrap text-stone-600 hover:text-stone-800 transition-colors duration-200 text-sm flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-stone-200/40"
              >
                <Icon size={14} className="text-stone-500" />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </div>
      </div> */}
    </nav>
  );
}
