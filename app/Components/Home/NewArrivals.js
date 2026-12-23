import Image from "next/image";
import Link from "next/link";
import { fetchShopifyProducts } from "../../lib/shopify";
import { formatProductPrice } from "../../lib/formatProductPrice";
import { DELIVERY_AREAS, DELIVERY_FEE, WHATSAPP_NUMBER } from "../../lib/storeConfig";
import SectionHeading from "./SectionHeading";
import AddToCartMini from "./AddToCartMini";

const WHATSAPP_TEXT = "Hi Rosélle Studio, I have an idea for a gift and would like it made.";

export default async function NewArrivals() {
  const products = (await fetchShopifyProducts(3, "new-arrivals").catch(() => [])).slice(0, 3);

  return (
    <section aria-labelledby="new-arrivals" className="bg-shell-deep px-5 py-14 sm:px-8 md:py-20 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <SectionHeading id="new-arrivals" title="New arrivals" linkHref="/collections/new-arrivals" linkText="View collection" />
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-6">
          {products.map((p, i) => (
            // Phones and tablets show two, so the row stays even
            <article key={p.id} className={`min-w-0 ${i === 2 ? "hidden lg:block" : ""}`}>
              <Link href={`/products/${p.handle}`} className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 focus-visible:ring-offset-4 focus-visible:ring-offset-shell-deep">
                <span className="relative block aspect-square overflow-hidden rounded-2xl bg-shell">
                  {p.image && (
                    <Image
                      src={p.image}
                      alt={p.altText || p.Heading}
                      fill
                      sizes="(min-width: 1024px) 23vw, 50vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  )}
                </span>
                <h3 className="mt-4 font-serif text-lg leading-snug text-forest-800 md:text-xl">{p.Heading}</h3>
              </Link>
              <p className="mt-1 text-sm text-stone-600">{formatProductPrice(p)}</p>
              <AddToCartMini product={p} />
            </article>
          ))}

          <aside className="col-span-2 flex flex-col justify-between rounded-2xl bg-forest-800 p-7 text-shell lg:col-span-1">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-sage-200">Made to order in Lahore</p>
              <h3 className="mt-4 font-serif text-3xl leading-tight">Tell us what you have in mind.</h3>
              <p className="mt-4 text-sm leading-relaxed text-sage-100/90">
                Gifts inside a basket, other colours, or something entirely new.
                Share the idea and we will make it for you.
              </p>
            </div>
            <div className="mt-8">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_TEXT)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center rounded-full bg-blush-200 px-6 text-[11px] font-medium uppercase tracking-[0.16em] text-forest-900 transition-colors hover:bg-blush-100"
              >
                Message us on WhatsApp
              </a>
              <p className="mt-4 text-xs text-sage-200">
                Flat Rs.{DELIVERY_FEE} delivery in {DELIVERY_AREAS[0].city}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
