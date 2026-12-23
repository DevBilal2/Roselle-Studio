"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronDown } from "lucide-react";

const DROPDOWN_MAX_W = 1040;
const VIEW_MARGIN = 16;

export default function FeaturedProductsDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ left: 0, top: 0 });
  const [panelWidth, setPanelWidth] = useState(DROPDOWN_MAX_W);
  // Collections in columns (Explore, Occasions, Budget) and one product for the picture card
  const [menu, setMenu] = useState({ groups: [], feature: null });
  const [loading, setLoading] = useState(true);
  const triggerRef = useRef(null);
  const dropdownRef = useRef(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    fetch("/api/shop-menu")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) =>
        setMenu({
          groups: Array.isArray(data?.groups) ? data.groups : [],
          feature: data?.feature || null,
        })
      )
      .catch(() => setMenu({ groups: [], feature: null }))
      .finally(() => setLoading(false));
  }, []);

  const closeMenu = () => {
    setIsVisible(false);
    setTimeout(() => setIsOpen(false), 200);
  };

  const handleMouseEnter = () => {
    clearTimeout(timeoutRef.current);

    if (triggerRef.current) {
      requestAnimationFrame(() => {
        if (triggerRef.current) {
          const rect = triggerRef.current.getBoundingClientRect();
          const vw = window.innerWidth;
          const dw = Math.min(
            DROPDOWN_MAX_W,
            Math.max(280, vw - VIEW_MARGIN * 2)
          );
          const leftPosition = Math.max(
            VIEW_MARGIN,
            Math.min(
              rect.left + rect.width / 2 - dw / 2,
              vw - dw - VIEW_MARGIN
            )
          );

          requestAnimationFrame(() => {
            setPanelWidth(dw);
            setDropdownPosition({
              left: leftPosition,
              top: rect.bottom + 4,
            });
            setIsOpen(true);
            setTimeout(() => setIsVisible(true), 10);
          });
        }
      });
    } else {
      setIsOpen(true);
      setTimeout(() => setIsVisible(true), 10);
    }
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => setIsOpen(false), 200);
    }, 150);
  };

  const handleDropdownMouseEnter = () => {
    clearTimeout(timeoutRef.current);
  };

  const handleDropdownMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => setIsOpen(false), 200);
    }, 150);
  };

  // Handle window resize - keep dropdown under trigger (viewport-relative for fixed)
  useEffect(() => {
    let resizeTimeout;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        if (isOpen && triggerRef.current) {
          requestAnimationFrame(() => {
            if (triggerRef.current) {
              const rect = triggerRef.current.getBoundingClientRect();
              const vw = window.innerWidth;
              const dw = Math.min(
                DROPDOWN_MAX_W,
                Math.max(280, vw - VIEW_MARGIN * 2)
              );
              const leftPosition = Math.max(
                VIEW_MARGIN,
                Math.min(
                  rect.left + rect.width / 2 - dw / 2,
                  vw - dw - VIEW_MARGIN
                )
              );
              requestAnimationFrame(() => {
                setPanelWidth(dw);
                setDropdownPosition({
                  left: leftPosition,
                  top: rect.bottom + 4,
                });
              });
            }
          });
        }
      }, 150);
    };

    window.addEventListener("resize", handleResize, { passive: true });
    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(resizeTimeout);
    };
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target)
      ) {
        setIsVisible(false);
        setTimeout(() => setIsOpen(false), 200);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      clearTimeout(timeoutRef.current);
    };
  }, []);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock document scroll while open (html + body). No padding-right — avoids the
  // “extra gutter” feel on hover; globals.css scrollbar-gutter: stable helps layout.
  useEffect(() => {
    if (!isOpen) return;

    const html = document.documentElement;
    const body = document.body;

    const prev = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      htmlOS: html.style.overscrollBehavior,
      bodyOS: body.style.overscrollBehavior,
    };

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    body.style.overscrollBehavior = "none";

    const isInsidePanel = (target) =>
      typeof target?.closest === "function" &&
      target.closest("[data-shop-dropdown-panel]");

    const isEditableTarget = (target) =>
      typeof target?.closest === "function" &&
      target.closest("input, textarea, select, [contenteditable=true]");

    const preventWheelTouch = (e) => {
      if (isInsidePanel(e.target)) return;
      e.preventDefault();
    };

    const preventScrollKeys = (e) => {
      if (isInsidePanel(e.target) || isEditableTarget(e.target)) return;
      const k = e.key;
      if (
        k === " " ||
        k === "PageUp" ||
        k === "PageDown" ||
        k === "ArrowUp" ||
        k === "ArrowDown" ||
        k === "Home" ||
        k === "End"
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener("wheel", preventWheelTouch, { passive: false });
    document.addEventListener("touchmove", preventWheelTouch, {
      passive: false,
    });
    window.addEventListener("keydown", preventScrollKeys);

    return () => {
      html.style.overflow = prev.htmlOverflow;
      body.style.overflow = prev.bodyOverflow;
      html.style.overscrollBehavior = prev.htmlOS;
      body.style.overscrollBehavior = prev.bodyOS;
      document.removeEventListener("wheel", preventWheelTouch);
      document.removeEventListener("touchmove", preventWheelTouch);
      window.removeEventListener("keydown", preventScrollKeys);
    };
  }, [isOpen]);

  return (
    <>
      <div className="relative" ref={triggerRef}>
        <div
          className="relative"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <Link
            href="/allproducts"
className="no-underline whitespace-nowrap text-green-800 hover:text-green-700 transition-all duration-300 flex items-center gap-1.5 group"
            >
              <span className="relative after:content-['']  after:absolute after:left-0 after:-bottom-0.5 after:h-[1px] after:w-0 after:bg-green-600 after:transition-all after:duration-300 group-hover:after:w-full">
              Shop
            </span>
            <ChevronDown
              size={16}
              className={`text-green-700 group-hover:text-green-600 transition-transform duration-200 ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </Link>
        </div>
      </div>

      {isOpen && mounted && createPortal(
        <div
          ref={dropdownRef}
          data-shop-dropdown-panel
          className={`fixed top-0 max-h-[min(85vh,calc(100dvh-6rem))] z-[9999] overflow-y-auto overflow-x-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl transition-all duration-200 ${
            isVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 -translate-y-2 pointer-events-none"
          }`}
          style={{
            left: `${dropdownPosition.left}px`,
            top: `${dropdownPosition.top}px`,
            width: `${panelWidth}px`,
            transformOrigin: "top center",
          }}
          onMouseEnter={handleDropdownMouseEnter}
          onMouseLeave={handleDropdownMouseLeave}
        >
          <div className="p-4 sm:p-6 lg:p-8">
            {loading ? (
              <div className="py-8 text-center text-stone-500 text-sm">
                Loading collections…
              </div>
            ) : menu.groups.length === 0 ? (
              <div className="py-8 text-center text-stone-500 text-sm">
                No collections yet.
              </div>
            ) : (
              <div className="flex gap-6 lg:gap-10">
                <nav
                  aria-label="Shop collections"
                  className="grid min-w-0 flex-1 grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3"
                >
                  {menu.groups.map((group) => (
                    <div key={group.title} className="min-w-0">
                      <p className="mb-3 text-sm font-semibold text-green-800">
                        {group.title}
                      </p>
                      <ul className="space-y-0.5">
                        {group.collections.map((c) => (
                          <li key={c.handle}>
                            <Link
                              href={`/collections/${c.handle}`}
                              className="-mx-2 block rounded-lg px-2 py-2 text-[15px] text-stone-800 transition-colors hover:bg-green-50 hover:text-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 touch-manipulation"
                              onClick={closeMenu}
                            >
                              {c.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </nav>

                {menu.feature && (
                  <Link
                    href={`/products/${menu.feature.handle}`}
                    onClick={closeMenu}
                    className="group/card relative hidden w-60 shrink-0 overflow-hidden rounded-2xl border border-stone-200 bg-stone-50 lg:block aspect-[4/5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
                  >
                    {menu.feature.image && (
                      <Image
                        src={menu.feature.image}
                        alt={menu.feature.altText || menu.feature.title}
                        fill
                        sizes="240px"
                        className="object-cover transition-transform duration-500 group-hover/card:scale-105 motion-reduce:transition-none motion-reduce:group-hover/card:scale-100"
                      />
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-white via-white/95 to-white/0 px-4 pb-4 pt-10">
                      <p className="text-xs text-stone-600">{menu.feature.label}</p>
                      <p className="mt-0.5 font-serif text-base leading-snug text-stone-900 line-clamp-2">
                        {menu.feature.title}
                      </p>
                      <span className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-green-800">
                        Shop now
                        <ArrowRight
                          size={14}
                          aria-hidden="true"
                          className="transition-transform group-hover/card:translate-x-0.5"
                        />
                      </span>
                    </div>
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
