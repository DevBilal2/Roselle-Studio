"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { formatProductPrice } from "../../lib/formatProductPrice";
import ProductCardImage from "../ProductCardImage";

const ProductsGrid = ({ data }) => {
  const router = useRouter();
  const [visibleCount, setVisibleCount] = useState(4);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    let resizeTimeout;
    const updateCount = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        requestAnimationFrame(() => {
          const width = window.innerWidth;
          if (width < 640) setVisibleCount(2);
          else if (width < 768) setVisibleCount(2);
          else if (width < 1024) setVisibleCount(3);
          else setVisibleCount(4);
        });
      }, 150);
    };

    if (typeof window !== "undefined") {
      updateCount();
      window.addEventListener("resize", updateCount, { passive: true });
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("resize", updateCount);
        clearTimeout(resizeTimeout);
      }
    };
  }, []);

  const visibleItems = expanded ? data : data.slice(0, visibleCount);

  // Same column width however many products a row has, so two products
  // don't stretch to fill the row: 2 across on small tablets, 3 on tablets,
  // 4 on computers.
  const gridColsClass = "grid-cols-2 md:grid-cols-3 lg:grid-cols-4";

  const handleViewDetails = (product) => {
    if (product.handle) {
      router.push(`/products/${product.handle}`);
    } else if (product.id) {
      router.push(`/products/${product.id}`);
    }
  };

  const card = (item, extraClass = "") => (
    <button
      key={item.id}
      type="button"
      onClick={() => handleViewDetails(item)}
      className={`group min-w-0 cursor-pointer touch-manipulation text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2 ${extraClass}`}
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-stone-50 sm:rounded-none">
        <ProductCardImage item={item} />
      </div>
      <div className="mt-2 sm:mt-4 flex flex-col items-start gap-0.5 sm:items-center sm:gap-1 px-0.5 text-left sm:px-1 sm:text-center">
        <h3 className="font-serif text-sm font-semibold leading-snug text-stone-900 line-clamp-2 sm:text-[1.05rem]">
          {item.Heading || item.title}
        </h3>
        <p className="font-serif text-base font-medium text-stone-800 sm:text-xl">
          {formatProductPrice(item)}
        </p>
      </div>
    </button>
  );

  return (
    <div className="w-full">
      {/* Phones: one row you swipe sideways; the next card peeks in so it is clear there is more */}
      <div className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:hidden">
        {data.map((item) => card(item, "w-[42%] shrink-0 snap-start"))}
      </div>

      {/* Bigger screens: the grid */}
      <div className={`hidden sm:grid min-w-0 gap-x-3 gap-y-6 sm:gap-10 ${gridColsClass}`}>
        {visibleItems.map((item) => card(item, "w-full"))}
      </div>

      {data.length > visibleCount && (
        <div className="mt-8 sm:mt-12 hidden text-center sm:block">
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="rounded-lg bg-stone-800 px-8 py-3 font-medium text-white transition-colors hover:bg-stone-900"
          >
            {expanded ? "Show Less" : `View All ${data.length} Products`}
          </button>
        </div>
      )}
    </div>
  );
};

export default ProductsGrid;
