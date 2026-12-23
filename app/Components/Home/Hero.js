import Image from "next/image";
import Link from "next/link";
import { fetchProductByHandle } from "../../lib/shopify";
import { HERO_PRODUCT_HANDLE } from "../../lib/storeConfig";

// The top of the homepage: the promise, two ways in, and one arched photo
export default async function Hero() {
  const product = await fetchProductByHandle(HERO_PRODUCT_HANDLE).catch(() => null);
  const photo = product?.featuredImage?.url || null;

  return (
    <section className="bg-forest-800 text-shell">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.15fr_1fr] md:gap-12 md:py-20 lg:px-12 lg:py-24">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-sage-200 sm:text-xs">
            Floral and gifting studio · Lahore
          </p>
          <h1 className="mt-5 font-serif text-[2.6rem] leading-[1.05] font-normal text-balance sm:text-5xl lg:text-[4.1rem]">
            Gifts she will keep,{" "}
            <em className="text-blush-200">long after the day.</em>
          </h1>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-sage-100/90 sm:text-base">
            Bouquets, baskets and gift sets, arranged by hand and presented the
            way a gift should be. Made to order in Lahore.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/collections/gift-sets"
              className="inline-flex min-h-12 items-center rounded-full bg-blush-200 px-7 text-xs font-medium uppercase tracking-[0.16em] text-forest-900 transition-colors hover:bg-blush-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blush-200 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-800"
            >
              Shop gifting
            </Link>
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center rounded-full border border-sage-200/60 px-7 text-xs font-medium uppercase tracking-[0.16em] text-shell transition-colors hover:border-shell hover:bg-forest-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-shell"
            >
              Corporate and events
            </Link>
          </div>
        </div>

        <div className="relative mx-auto aspect-[4/5] w-full max-w-[22rem] overflow-hidden rounded-t-full rounded-b-2xl bg-blush-200 md:max-w-none">
          {photo && (
            <Image
              src={photo}
              alt={product?.featuredImage?.altText || product?.title || "A Rosélle Studio gift"}
              fill
              priority
              sizes="(min-width: 768px) 42vw, 90vw"
              className="object-cover"
            />
          )}
        </div>
      </div>
    </section>
  );
}
