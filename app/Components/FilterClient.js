// components/FiltersClient.jsx (FIXED - NO PAGE RELOADS)
"use client";
import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Filter, X, Tag, SlidersHorizontal, ArrowUpDown } from "lucide-react";

export default function FiltersClient({ categories, allTags }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get("category") || "all";
  const currentPrice = searchParams.get("price") || "";
  const currentTag = searchParams.get("tag") || "";
  const currentSearch = searchParams.get("search") || "";
  const currentSort = searchParams.get("sort") || "featured";

  // Create URL with updated search params
  const createQueryString = (updates) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });

    // Reset page when filters change
    if (!updates.page && updates.page !== 0) {
      params.delete("page");
    }

    return params.toString();
  };

  // Handle filter click WITHOUT page reload
  const handleFilterClick = (updates) => {
    const queryString = createQueryString(updates);
    router.push(`${pathname}?${queryString}`, { scroll: false });
  };

  // Check if any filters are active
  const hasActiveFilters =
    currentCategory !== "all" || currentPrice || currentTag || currentSearch;

  // Clear all filters
  const clearAllFilters = () => {
    router.push(pathname, { scroll: false });
  };

  // Clear specific filter
  const clearFilter = (filterName) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete(filterName);
    params.delete("page"); // Reset to page 1
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  // Phones and tablets: price and tags sit in a sheet that slides up from the bottom
  const [moreOpen, setMoreOpen] = useState(false);
  const extraCount = (currentPrice ? 1 : 0) + (currentTag ? 1 : 0);

  // Stop the page behind the sheet from scrolling while it is open
  useEffect(() => {
    if (!moreOpen) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setMoreOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = before;
      window.removeEventListener("keydown", onKey);
    };
  }, [moreOpen]);

  const activeFilters = hasActiveFilters ? (
    <div className="mb-6 pb-4 border-b border-stone-200">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-bold text-stone-800">Active Filters</h3>
        <button
          onClick={clearAllFilters}
          className="text-sm text-stone-600 hover:text-stone-800 flex items-center gap-1"
        >
          <X size={14} />
          Clear All
        </button>
      </div>

      {/* Active Filter Chips */}
      <div className="flex flex-wrap gap-2">
        {currentCategory !== "all" && (
          <div className="flex items-center gap-1 px-3 py-1 bg-stone-100 text-stone-700 rounded-full text-sm border border-stone-200">
            <span>
              Category:{" "}
              {categories.find((c) => c.id === currentCategory)?.name ||
                currentCategory}
            </span>
            <button
              onClick={() => clearFilter("category")}
              className="ml-1 text-stone-800 hover:text-stone-900"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {currentPrice && (
          <div className="flex items-center gap-1 px-3 py-1 bg-stone-100 text-stone-700 rounded-full text-sm border border-stone-200">
            <span>
              Price:{" "}
              {[
                { label: "Under 500", value: "under-500" },
                { label: "500 - 1000", value: "500-1000" },
                { label: "1000 - 2000", value: "1000-2000" },
                { label: "Over 2000", value: "over-2000" },
              ].find((r) => r.value === currentPrice)?.label ||
                currentPrice}
            </span>
            <button
              onClick={() => clearFilter("price")}
              className="ml-1 text-stone-800 hover:text-stone-900"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {currentTag && (
          <div className="flex items-center gap-1 px-3 py-1 bg-stone-100 text-stone-700 rounded-full text-sm border border-stone-200">
            <Tag size={12} className="text-stone-600" />
            <span>Tag: {currentTag}</span>
            <button
              onClick={() => clearFilter("tag")}
              className="ml-1 text-stone-800 hover:text-stone-900"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {currentSearch && (
          <div className="flex items-center gap-1 px-3 py-1 bg-stone-100 text-stone-700 rounded-full text-sm border border-stone-200">
            <span>Search: &quot;{currentSearch}&quot;</span>
            <button
              onClick={() => clearFilter("search")}
              className="ml-1 text-stone-800 hover:text-stone-900"
            >
              <X size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  ) : null;

  const priceFilter = (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-stone-800">Price Range</h3>
        {currentPrice && (
          <button
            onClick={() => clearFilter("price")}
            className="text-xs text-stone-600 hover:text-stone-800"
          >
            Clear
          </button>
        )}
      </div>
      <div className="space-y-2">
        {[
          { label: "Under 500", value: "under-500" },
          { label: "500 - 1000", value: "500-1000" },
          { label: "1000 - 2000", value: "1000-2000" },
          { label: "Over 2000", value: "over-2000" },
        ].map((range) => (
          <button
            key={range.value}
            onClick={() =>
              handleFilterClick({
                price: range.value,
                page: 1,
              })
            }
            className={`w-full text-left block py-2 px-3 rounded-lg transition-colors border ${
              currentPrice === range.value
                ? "bg-stone-800 text-white border-stone-900 shadow-sm font-medium"
                : "text-stone-600 hover:bg-stone-50 border-stone-100"
            }`}
          >
            {range.label}
          </button>
        ))}
      </div>
    </div>
  );

  const tagFilter = (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-stone-800">Popular Tags</h3>
        {currentTag && (
          <button
            onClick={() => clearFilter("tag")}
            className="text-xs text-stone-600 hover:text-stone-800"
          >
            Clear
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {allTags.slice(0, 10).map((tag) => (
          <button
            key={tag}
            onClick={() =>
              handleFilterClick({
                tag: tag.toLowerCase(),
                page: 1,
              })
            }
            className={`px-3 py-1 text-sm rounded-full transition-all flex items-center gap-1 border ${
              currentTag === tag.toLowerCase()
                ? "bg-stone-800 text-white border-stone-900 shadow-sm"
                : "bg-stone-50 text-stone-700 hover:bg-stone-100 border-stone-200"
            }`}
          >
            <Tag
              size={12}
              className={
                currentTag === tag.toLowerCase()
                  ? "text-white"
                  : "text-stone-600"
              }
            />
            {tag}
            {currentTag === tag.toLowerCase() && (
              <X size={12} className="ml-1" />
            )}
          </button>
        ))}
      </div>

      {/* Clear Tag Filter Button (when tag is selected) */}
      {currentTag &&
        allTags.slice(0, 10).some((t) => t.toLowerCase() === currentTag) ===
          false && (
          <div className="mt-4 p-3 bg-stone-50 rounded-lg border border-stone-100">
            <div className="flex items-center justify-between">
              <span className="text-stone-700 text-sm">
                Active tag: <strong>{currentTag}</strong>
              </span>
              <button
                onClick={() => clearFilter("tag")}
                className="text-stone-600 hover:text-stone-800 text-sm flex items-center gap-1"
              >
                <X size={14} />
                Remove
              </button>
            </div>
          </div>
        )}
    </div>
  );

  return (
    <>
      {/* Phones and tablets: categories in one row you swipe sideways */}
      <div className="lg:hidden">
        <div
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-5 sm:px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Categories"
        >
          {categories.map((category) => {
            const active = currentCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  handleFilterClick({
                    category: category.id,
                    page: 1,
                  })
                }
                className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors touch-manipulation ${
                  active
                    ? "border-stone-900 bg-stone-900 text-white"
                    : "border-stone-200 bg-white text-stone-700 active:bg-stone-100"
                }`}
              >
                {category.name}
                {category.count > 0 && (
                  <span className={active ? "ml-1 text-stone-300" : "ml-1 text-stone-400"}>
                    {category.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Filter and Sort side by side, like a shopping app */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-haspopup="dialog"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-800 touch-manipulation active:bg-stone-100"
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
            Filter
            {extraCount > 0 && (
              <span className="rounded-full bg-stone-900 px-2 py-0.5 text-xs text-white">
                {extraCount}
              </span>
            )}
          </button>
          <label className="relative inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-800">
            <ArrowUpDown size={16} aria-hidden="true" />
            <span className="sr-only">Sort by</span>
            <select
              value={currentSort}
              onChange={(e) => handleFilterClick({ sort: e.target.value, page: 1 })}
              className="max-w-full appearance-none bg-transparent pr-1 text-sm font-semibold text-stone-800 focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </label>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="mt-2 inline-flex min-h-10 items-center gap-1 text-sm font-medium text-stone-600 underline underline-offset-2"
          >
            <X size={14} aria-hidden="true" />
            Clear all filters
          </button>
        )}

        {/* The sheet */}
        {moreOpen && (
          <div className="fixed inset-0 z-[1001]" role="dialog" aria-modal="true" aria-label="Filter products">
            <button
              type="button"
              aria-label="Close filters"
              className="absolute inset-0 h-full w-full bg-black/40"
              onClick={() => setMoreOpen(false)}
            />
            <div className="absolute inset-x-0 bottom-0 flex max-h-[85dvh] flex-col rounded-t-3xl bg-white shadow-2xl">
              <div className="relative flex items-center justify-between border-b border-stone-100 px-5 pb-3 pt-5">
                <span className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-stone-300" aria-hidden="true" />
                <h2 className="text-lg font-bold text-stone-900">Filter</h2>
                <button
                  type="button"
                  onClick={() => setMoreOpen(false)}
                  aria-label="Close"
                  className="flex h-10 w-10 items-center justify-center rounded-full text-stone-600 active:bg-stone-100"
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-5">
                {priceFilter}
                {allTags?.length > 0 && tagFilter}
              </div>
              <div className="flex gap-3 border-t border-stone-100 px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
                <button
                  type="button"
                  onClick={() => handleFilterClick({ price: null, tag: null })}
                  className="flex-1 rounded-full border border-stone-300 py-3 font-semibold text-stone-800 active:bg-stone-100"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => setMoreOpen(false)}
                  className="flex-[2] rounded-full bg-stone-900 py-3 font-semibold text-white active:bg-stone-800"
                >
                  Show products
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Wide screens: the sidebar */}
      <div className="hidden lg:block bg-white rounded-2xl border border-stone-200 shadow-sm p-6 sticky top-8">
        {activeFilters}

        {/* Categories */}
        <div className="mb-8">
          <h3 className="text-lg font-bold text-stone-800 mb-4 flex items-center gap-2">
            <Filter size={18} className="text-stone-600" />
            Categories
            {currentCategory !== "all" && (
              <button
                onClick={() => clearFilter("category")}
                className="ml-auto text-xs text-stone-600 hover:text-stone-800"
              >
                Clear
              </button>
            )}
          </h3>
          <div className="space-y-2">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() =>
                  handleFilterClick({
                    category: category.id,
                    page: 1,
                  })
                }
                className={`w-full text-left flex items-center justify-between py-2 px-3 rounded-lg transition-colors group border ${
                  currentCategory === category.id
                    ? "bg-stone-800 text-white border-stone-900 shadow-sm"
                    : "text-stone-600 hover:bg-stone-50 border-stone-100"
                }`}
              >
                <div className="flex items-center gap-2">
                  {currentCategory === category.id && (
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  )}
                  <span
                    className={
                      currentCategory === category.id ? "font-medium" : ""
                    }
                  >
                    {category.name}
                  </span>
                </div>
                <span
                  className={`text-sm ${
                    currentCategory === category.id
                      ? "text-stone-200 font-medium"
                      : "text-stone-400"
                  }`}
                >
                  ({category.count})
                </span>
              </button>
            ))}
          </div>
        </div>

        {priceFilter}

        {tagFilter}
      </div>
    </>
  );
}
