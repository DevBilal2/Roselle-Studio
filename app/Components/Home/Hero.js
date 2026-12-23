import Image from "next/image";
import Link from "next/link";
import { HERO_PHOTO } from "../../lib/storeConfig";

// The top of the homepage: one full photo, with the promise and two ways in over it
export default function Hero() {
  return (
    <section className="relative isolate flex min-h-[calc(100svh-7rem)] items-end overflow-hidden bg-forest-900 text-shell md:min-h-[38rem] md:items-center lg:min-h-[44rem]">
      {/* Tall photo on phones, wide photo on tablets and computers */}
      <Image
        src={HERO_PHOTO.src}
        alt={HERO_PHOTO.alt}
        fill
        priority
        quality={90}
        sizes="(min-width: 768px) 1px, 100vw"
        className="-z-20 object-cover object-[50%_70%] md:hidden"
      />
      <Image
        src={HERO_PHOTO.wideSrc}
        alt=""
        fill
        priority
        quality={90}
        sizes="(min-width: 768px) 100vw, 1px"
        className="-z-20 hidden object-cover object-[70%_50%] md:block"
      />
      {/* Shade so the words stay readable: from below on phones, from the left on computers */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-950/90 via-forest-950/45 to-transparent md:bg-gradient-to-r md:from-forest-950/75 md:via-forest-950/30 md:to-transparent"
      />

      <div className="mx-auto w-full max-w-7xl px-5 pb-12 pt-40 sm:px-8 md:py-24 lg:px-12">
        <div className="max-w-xl">
          <p className="text-[11px] uppercase tracking-[0.22em] text-sage-100 sm:text-xs">Floral and gifting studio · Lahore</p>
          <h1 className="mt-4 font-serif text-[2.6rem] leading-[1.05] font-normal text-balance sm:text-5xl lg:text-[4.1rem]">
            Gifts she will keep,{" "}
            <em className="text-blush-200">long after the day.</em>
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-shell/90 sm:text-base">
            Bouquets, baskets and gift sets, arranged by hand and presented the
            way a gift should be. Made to order in Lahore.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/collections/gift-sets"
              className="inline-flex min-h-12 items-center rounded-full bg-blush-200 px-7 text-xs font-medium uppercase tracking-[0.16em] text-forest-900 transition-colors hover:bg-blush-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blush-200 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-900"
            >
              Shop gifting
            </Link>
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center rounded-full border border-shell/60 px-7 text-xs font-medium uppercase tracking-[0.16em] text-shell transition-colors hover:border-shell hover:bg-shell/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-shell"
            >
              Corporate and events
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
