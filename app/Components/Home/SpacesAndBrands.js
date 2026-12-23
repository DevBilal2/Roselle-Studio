import Image from "next/image";
import Link from "next/link";
import { fetchProductByHandle } from "../../lib/shopify";
import { BUSINESS_SERVICES, SPACES_PRODUCT_HANDLE } from "../../lib/storeConfig";

// Work for offices, shops, weddings and companies
export default async function SpacesAndBrands() {
  const product = await fetchProductByHandle(SPACES_PRODUCT_HANDLE).catch(() => null);
  const photo = product?.featuredImage?.url || null;

  return (
    <section aria-labelledby="spaces-and-brands" className="bg-forest-900 px-5 py-16 text-shell sm:px-8 md:py-24 lg:px-12">
      <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2 md:gap-16">
        <div className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-forest-700">
          {photo && (
            <Image
              src={photo}
              alt={product?.featuredImage?.altText || product?.title || ""}
              fill
              sizes="(min-width: 768px) 45vw, 90vw"
              className="object-cover"
            />
          )}
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-sage-200 sm:text-xs">
            Corporate, events and bulk
          </p>
          <h2 id="spaces-and-brands" className="mt-4 font-serif text-4xl leading-tight font-normal text-balance md:text-5xl">
            Floral design for <em className="text-blush-200">spaces and brands.</em>
          </h2>
          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-sage-100/90">
            From reception desks to wedding stages, we style with a quiet eye,
            so every arrangement looks considered and stays beautiful.
          </p>
          <ul className="mt-8 divide-y divide-sage-200/20 border-y border-sage-200/20">
            {BUSINESS_SERVICES.map((s) => (
              <li key={s} className="py-3.5 font-serif text-xl">{s}</li>
            ))}
          </ul>
          <Link
            href="/contact"
            className="mt-8 inline-flex min-h-11 items-center rounded-full bg-blush-200 px-7 text-[11px] font-medium uppercase tracking-[0.16em] text-forest-900 transition-colors hover:bg-blush-100"
          >
            Contact us
          </Link>
        </div>
      </div>
    </section>
  );
}
