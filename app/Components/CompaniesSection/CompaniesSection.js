import React from "react";
import { fetchShopifyCollections } from "../../lib/shopify";
import Image from "next/image";
import {
  CATEGORY_PHOTO_FOCUS,
  CATEGORY_PHOTOS,
  HOME_COLLECTION_CARDS,
} from "../../lib/storeConfig";
import {
  Cake,
  ChevronRight,
  Flower2,
  Gem,
  Gift,
  Heart,
  Moon,
  Package,
  PartyPopper,
  Sparkles,
} from "lucide-react";

/** Up to four shortcuts: the collections listed in HOME_COLLECTION_CARDS, in
 *  that order, that have products. */
function pickCards(collections) {
  const list = Array.isArray(collections) ? collections : [];
  return HOME_COLLECTION_CARDS.map((handle) =>
    list.find((c) => c.handle === handle)
  )
    .filter((c) => c && c.hasProducts)
    .slice(0, 4);
}

// Line icon per collection, for one with no photo in CATEGORY_PHOTOS
const CATEGORY_ICONS = {
  bouquets: Flower2,
  "flower-boxes": Package,
  "gift-sets": Gift,
  "vases-and-decor": Sparkles,
  balloons: PartyPopper,
  birthday: Cake,
  anniversary: Heart,
  wedding: Gem,
  "eid-and-ramadan": Moon,
  congratulations: PartyPopper,
};

export default async function CollectionsSection() {
  // Fetch with timeout to prevent blocking server response
  const collections = await Promise.race([
    fetchShopifyCollections(50),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Timeout")), 5000)
    ),
  ]).catch(() => []); // Return empty array on timeout/error

  const collectionData = pickCards(collections);
  if (collectionData.length === 0) return null;

  return (
    <section className="bg-white py-8 md:py-16" aria-labelledby="shop-by-category">
      <div className="container mx-auto px-4">
        <div className="mb-4 flex items-center justify-between gap-4 md:mb-8">
          <h2 id="shop-by-category" className="font-serif text-xl font-bold text-stone-900 sm:text-3xl md:text-4xl">
            Shop by category
          </h2>
          <a href="/allproducts" className="group inline-flex min-h-10 shrink-0 items-center gap-1 text-sm font-medium text-emerald-800 sm:text-base">
            See all <ChevronRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
          </a>
        </div>
        {/* Photo cards, left-aligned under the heading: 2 across on phones,
            4 across on bigger screens */}
        <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4 md:gap-6">
          {collectionData.map((collection) => {
            const handle = collection.handle || collection.id.toString();
            const Icon = CATEGORY_ICONS[handle] || Flower2;
            const photo = CATEGORY_PHOTOS[handle];
            return (
              <li key={collection.id}>
                <a
                  href={`/collections/${handle}`}
                  className="group block touch-manipulation rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
                >
                  <span className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl bg-stone-100 text-emerald-800 md:aspect-[4/5]">
                    {photo ? (
                      <Image
                        src={photo}
                        alt=""
                        fill
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        style={{ objectPosition: CATEGORY_PHOTO_FOCUS[handle] || "center" }}
                        sizes="(min-width: 1280px) 300px, (min-width: 768px) 25vw, 50vw"
                        quality={75}
                      />
                    ) : (
                      <Icon strokeWidth={1.5} aria-hidden="true" className="h-10 w-10" />
                    )}
                  </span>
                  <span className="mt-2 flex items-center gap-1 text-sm font-medium text-stone-900 sm:mt-3 sm:text-base">
                    {collection.title}
                    <ChevronRight size={16} aria-hidden="true" className="text-stone-400 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
