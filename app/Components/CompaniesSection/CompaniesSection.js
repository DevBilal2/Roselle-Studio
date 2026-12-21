import React from "react";
import { fetchShopifyCollections } from "../../lib/shopify";
import { HOME_COLLECTION_CARDS } from "../../lib/storeConfig";
import Image from "next/image";
import { ChevronRight, Flower2, Gift, Sparkles, PartyPopper, LayoutGrid } from "lucide-react";

/** Up to four cards: the collections listed in HOME_COLLECTION_CARDS, in that
 *  order, that have products. Each gets the collection's own picture, or else
 *  a photo of one of its products, using a different photo per card while
 *  there are enough. */
function pickCards(collections) {
  const list = Array.isArray(collections) ? collections : [];
  const picked = HOME_COLLECTION_CARDS.map((handle) =>
    list.find((c) => c.handle === handle)
  )
    .filter((c) => c && c.hasProducts)
    .slice(0, 4);
  const used = new Set();
  return picked.map((c) => {
    let image = c.image ? { url: c.image, altText: c.altText || c.title } : null;
    if (!image && c.productImages?.length) {
      const fresh = c.productImages.find((img) => !used.has(img.url));
      image = fresh || c.productImages[0];
    }
    if (image) used.add(image.url);
    return { ...c, cardImage: image };
  });
}

// Phones: one line icon per home collection, shown when the collection has no picture yet
const PHONE_ICONS = {
  bouquets: Flower2,
  "flower-boxes": Gift,
  "vases-and-decor": Sparkles,
  balloons: PartyPopper,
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
    {/* Phones: "Shop by category" as a row of round shortcuts you swipe sideways */}
    <section className="bg-white pt-6 pb-2 md:hidden" aria-labelledby="shop-by-category">
      <div className="mb-3 flex items-center justify-between px-4">
        <h2 id="shop-by-category" className="text-lg font-bold text-stone-900">
          Shop by category
        </h2>
        <a href="/allproducts" className="inline-flex min-h-10 items-center gap-0.5 text-sm font-medium text-emerald-800">
          See all <ChevronRight size={16} aria-hidden="true" />
        </a>
      </div>
      <ul className="flex gap-4 overflow-x-auto px-4 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <li className="shrink-0">
          <a href="/allproducts" className="flex w-[4.5rem] flex-col items-center gap-1.5 touch-manipulation">
            <span className="flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full bg-stone-900 text-white shadow-sm">
              <LayoutGrid size={26} strokeWidth={1.6} aria-hidden="true" />
            </span>
            <span className="text-center text-xs font-medium leading-tight text-stone-800">All</span>
          </a>
        </li>
        {collectionData.map((collection) => {
          const handle = collection.handle || collection.id.toString();
          const Icon = PHONE_ICONS[handle] || Flower2;
          return (
            <li key={collection.id} className="shrink-0">
              <a href={`/collections/${handle}`} className="flex w-[4.5rem] flex-col items-center gap-1.5 touch-manipulation">
                <span className="relative flex h-[4.5rem] w-[4.5rem] items-center justify-center overflow-hidden rounded-full bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100">
                  {collection.cardImage ? (
                    <Image
                      src={collection.cardImage.url}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="72px"
                      quality={70}
                    />
                  ) : (
                    <Icon size={28} strokeWidth={1.6} aria-hidden="true" />
                  )}
                </span>
                <span className="line-clamp-2 text-center text-xs font-medium leading-tight text-stone-800">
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
