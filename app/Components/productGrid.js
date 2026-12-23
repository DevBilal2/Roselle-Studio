"use client";
import React from "react";
import { useRouter } from "next/navigation";
import { formatProductPrice } from "../lib/formatProductPrice";
import ProductCardImage from "./ProductCardImage";

const ProductGrid = ({ data }) => {
  const router = useRouter();

  const handleViewDetails = (product) => {
    if (product.handle) {
      router.push(`/products/${product.handle}`);
    } else if (product.id) {
      router.push(`/products/${product.id}`);
    }
  };

  // As many cards as fit: each at least about 150px and up to about 240px wide
  return (
    <div className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(clamp(9.5rem,22vw,15rem),1fr))] gap-x-3 gap-y-7 sm:gap-x-5 lg:gap-x-6 lg:gap-y-10">
      {data.map((item, index) => (
        <button
          key={item.id || index}
          type="button"
          onClick={() => handleViewDetails(item)}
          className="group w-full min-w-0 cursor-pointer touch-manipulation text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2"
        >
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-shell-deep">
            <ProductCardImage item={item} />
          </div>
          <div className="mt-3 flex flex-col gap-0.5 px-0.5">
            <h3 className="font-serif text-[15px] leading-snug text-forest-800 line-clamp-2 sm:text-base">
              {item.Heading || item.title}
            </h3>
            <p className="text-sm text-stone-600">
              {formatProductPrice(item)}
            </p>
          </div>
        </button>
      ))}
    </div>
  );
};

export default ProductGrid;
