import Image from "next/image";
import Link from "next/link";
import { fetchShopifyCollections } from "../../lib/shopify";
import { CATEGORY_PHOTOS, CATEGORY_PHOTO_FOCUS, HOME_OCCASION_CARDS } from "../../lib/storeConfig";
import SectionHeading from "./SectionHeading";

// Soft backgrounds behind each card, in turn, while a photo loads or if none
const TINTS = ["bg-blush-200", "bg-sage-100", "bg-blush-200", "bg-sage-100"];

export default async function ShopByOccasion() {
  const collections = await fetchShopifyCollections(50).catch(() => []);
  const cards = HOME_OCCASION_CARDS.map((handle) => collections.find((c) => c.handle === handle))
    .filter((c) => c && c.hasProducts)
    .slice(0, 4);
  if (cards.length === 0) return null;

  return (
    <section aria-labelledby="shop-by-occasion" className="bg-shell px-5 py-14 sm:px-8 md:py-20 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <SectionHeading id="shop-by-occasion" title="Shop by occasion" linkHref="/allproducts" linkText="See all" />
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {cards.map((c, i) => {
            const photo = CATEGORY_PHOTOS[c.handle] || c.image;
            return (
              <li key={c.handle}>
                <Link href={`/collections/${c.handle}`} className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 focus-visible:ring-offset-4 focus-visible:ring-offset-shell">
                  <span className={`relative block aspect-[4/5] overflow-hidden rounded-2xl ${TINTS[i % 4]}`}>
                    {photo && (
                      <Image
                        src={photo}
                        alt=""
                        fill
                        sizes="(min-width: 768px) 25vw, 50vw"
                        quality={75}
                        style={{ objectPosition: CATEGORY_PHOTO_FOCUS[c.handle] || "center" }}
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                    )}
                  </span>
                  <span className="mt-3 block font-serif text-xl text-forest-800 md:text-2xl">{c.title}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
