// Products.jsx (Server Component)
import React from "react";
import ProductsGrid from "./ServixeBoxGrid"; // Client component
import SlideInAnimation from "./SlideInAnimation";
import {
  fetchShopifyCollections,
  fetchShopifyProducts,
} from "../../lib/shopify";
import {
  HOME_HIDDEN_ROWS,
  HOME_PRODUCT_ROWS,
  orderCollections,
} from "../../lib/storeConfig";
import { Flower2, ShoppingBag, ChevronRight } from "lucide-react";

const MAX_ROWS = 3;

const Products = async () => {
  // Fetch collections from Shopify with timeout to prevent blocking
  const shopifyCollections = await Promise.race([
    fetchShopifyCollections(50),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Timeout")), 5000)
    ),
  ]).catch(() => []); // Return empty array on timeout/error

  // Featured collections first (order set in storeConfig), then the rest.
  // Only real Shopify products are shown; no placeholder data.
  const candidates = orderCollections(shopifyCollections, HOME_PRODUCT_ROWS).filter(
    (c) => !HOME_HIDDEN_ROWS.includes(c.handle)
  );
  // A row is shown only if it has a product the rows above have not shown,
  // so the same products are not repeated row after row.
  const collectionsWithProducts = [];
  const shownIds = new Set();
  for (const collection of candidates.slice(0, MAX_ROWS * 3)) {
    if (collectionsWithProducts.length >= MAX_ROWS) break;
    try {
      const products = await fetchShopifyProducts(4, collection.handle);
      if (products.some((p) => !shownIds.has(p.id))) {
        products.forEach((p) => shownIds.add(p.id));
        collectionsWithProducts.push({ ...collection, products });
      }
    } catch (error) {
      console.error(`Error fetching products for ${collection.title}:`, error);
    }
  }

  // No products in any collection yet: show nothing here, so the home page has no empty box
  if (collectionsWithProducts.length === 0) {
    return null;
  }

  return (
    <div
      id="products"
      className="scroll-mt-16 py-6 md:py-20 bg-white md:bg-gradient-to-b md:from-stone-50 md:to-white px-4"
    >
      <div className="container mx-auto">
        {/* Section Header */}
        <div className="text-left md:text-center mb-6 md:mb-16 max-w-3xl md:mx-auto">
          <div className="hidden md:inline-flex items-center gap-3 px-6 py-3 bg-white/80 backdrop-blur-sm rounded-full border border-stone-200 shadow-sm mb-6">
            <Flower2 size={20} className="text-amber-600" />
            <span className="text-sm font-medium text-stone-700">
              Featured Collections
            </span>
          </div>

          <SlideInAnimation
            delay={400}
            className="text-xl sm:text-4xl md:text-5xl font-serif font-bold text-stone-900 md:mb-6"
          >
            Our Featured Collections
          </SlideInAnimation>
          <SlideInAnimation delay={800} className="hidden md:block text-stone-600 text-lg">
            Discover beautiful floral arrangements from our curated collections
          </SlideInAnimation>
        </div>

        {/* Collections with Products */}
        <div className="space-y-8 md:space-y-20">
          {collectionsWithProducts.map((collection, collectionIndex) => (
            <div key={collection.id} className="space-y-3 md:space-y-8">
              {/* Collection Header: name on the left, "See all" on the right, one line on phones too */}
              <div className="flex flex-row items-center justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="truncate text-lg sm:text-3xl md:text-4xl font-serif font-bold text-stone-900 md:mb-2">
                    {collection.title}
                  </h2>
                </div>

                {collection.handle && (
                  <a
                    href={`/collections/${collection.handle}`}
                    className="group inline-flex min-h-10 shrink-0 items-center gap-1 sm:gap-2 text-sm sm:text-base text-emerald-800 sm:text-stone-800 hover:text-stone-900 font-medium"
                  >
                    <span className="sm:hidden">See all</span>
                    <span className="hidden sm:inline">View Collection</span>
                    <ChevronRight
                      size={18}
                      className="group-hover:translate-x-1 transition-transform"
                    />
                  </a>
                )}
              </div>

              {/* Products Grid for this Collection */}
              <div>
                <ProductsGrid
                  data={collection.products.slice(0, 4)} // Limit to 4 products per collection
                  collectionName={collection.title}
                />
              </div>

              {/* Divider between collections */}
              {collectionIndex < collectionsWithProducts.length - 1 && (
                <div className="hidden md:block h-px bg-gradient-to-r from-transparent via-stone-200 to-transparent"></div>
              )}
            </div>
          ))}
        </div>

        {/* View All Collections Button */}
        <div className="hidden md:block mt-20 pt-8 border-t border-stone-200">
          <div className="text-center">
            <div className="inline-flex flex-col items-center gap-6">
              <p className="text-stone-600 text-lg">Ready to explore more?</p>
              <a
                href="/allproducts"
                className="group inline-flex items-center gap-4 px-10 py-4 bg-gradient-to-r from-stone-800 to-stone-900 text-white rounded-xl hover:from-stone-900 hover:to-stone-950 transition-all duration-300 shadow-xl hover:shadow-2xl font-semibold text-lg"
              >
                <ShoppingBag size={24} />
                <span>View All Products</span>
                <ChevronRight
                  size={24}
                  className="group-hover:translate-x-2 transition-transform"
                />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;
