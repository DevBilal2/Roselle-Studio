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

      {/* Bigger screens. Few products are shown larger and centred (2 or 3
          across in a narrower block); 4 or more fill the row, 4 across on
          computers, 3 on tablets, 2 on small tablets. */}
      <div
        className={`mx-auto hidden min-w-0 flex-wrap justify-center gap-10 sm:flex ${
          visibleItems.length <= 2
            ? "max-w-3xl"
            : visibleItems.length === 3
              ? "max-w-5xl"
              : ""
        }`}
      >
        {visibleItems.map((item) =>
          card(
            item,
            visibleItems.length <= 2
              ? "w-[calc(50%-1.25rem)]"
              : visibleItems.length === 3
                ? "w-[calc(50%-1.25rem)] md:w-[calc(33.333%-1.667rem)]"
                : "w-[calc(50%-1.25rem)] md:w-[calc(33.333%-1.667rem)] lg:w-[calc(25%-1.875rem)]"
          )
        )}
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
