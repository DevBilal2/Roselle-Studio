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
  LayoutGrid,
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
    <>
    {/* "Shop by category" as round shortcuts: a row you swipe sideways on
        phones, centred on bigger screens */}
    <section className="bg-white pt-6 pb-2 md:pt-14 md:pb-6" aria-labelledby="shop-by-category">
      <div className="mx-auto mb-3 flex max-w-5xl items-center justify-between px-4 md:mb-8">
        <h2 id="shop-by-category" className="text-lg font-bold text-stone-900 md:font-serif md:text-3xl">
          Shop by category
        </h2>
        <a href="/allproducts" className="inline-flex min-h-10 items-center gap-0.5 text-sm font-medium text-emerald-800">
          See all <ChevronRight size={16} aria-hidden="true" />
        </a>
      </div>
      <ul className="flex gap-4 overflow-x-auto px-4 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:justify-center md:gap-10 md:overflow-visible">
        <li className="shrink-0">
          <a href="/allproducts" className="group flex w-[4.5rem] flex-col items-center gap-1.5 touch-manipulation md:w-28 md:gap-3">
            <span className="flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full bg-stone-900 text-white shadow-sm transition-transform duration-300 ease-out group-hover:-translate-y-1 md:h-28 md:w-28">
              <LayoutGrid strokeWidth={1.5} aria-hidden="true" className="h-7 w-7 md:h-10 md:w-10" />
            </span>
            <span className="text-center text-xs font-medium leading-tight text-stone-800 md:text-sm">All</span>
          </a>
        </li>
        {collectionData.map((collection) => {
          const handle = collection.handle || collection.id.toString();
          const Icon = CATEGORY_ICONS[handle] || Flower2;
          const photo = CATEGORY_PHOTOS[handle];
          return (
            <li key={collection.id} className="shrink-0">
              <a href={`/collections/${handle}`} className="group flex w-[4.5rem] flex-col items-center gap-1.5 touch-manipulation md:w-28 md:gap-3">
                <span className="relative flex h-[4.5rem] w-[4.5rem] items-center justify-center overflow-hidden rounded-full bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100 transition duration-300 ease-out group-hover:-translate-y-1 md:h-28 md:w-28">
                  {photo ? (
                    <Image
                      src={photo}
                      alt=""
                      fill
                      className="object-cover"
                      style={{ objectPosition: CATEGORY_PHOTO_FOCUS[handle] || "center" }}
                      sizes="(min-width: 768px) 112px, 72px"
                      quality={75}
                    />
                  ) : (
                    <Icon strokeWidth={1.5} aria-hidden="true" className="h-7 w-7 md:h-10 md:w-10" />
                  )}
                </span>
                <span className="line-clamp-2 text-center text-xs font-medium leading-tight text-stone-800 md:text-sm">
                  {collection.title}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>

    </>
  );
}
