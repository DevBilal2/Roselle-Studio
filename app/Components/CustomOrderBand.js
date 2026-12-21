import { MessageCircle, ChevronRight } from "lucide-react";
import { DELIVERY_SUMMARY, WHATSAPP_NUMBER } from "../lib/storeConfig";

const MESSAGE = "Hi, I'd like to ask about a custom order.";

/** Home page band under the products: the shop makes things to order, so
 *  customers who want something else, or gifts inside a basket, can ask. */
export default function CustomOrderBand() {
  return (
    <section
      aria-labelledby="custom-orders"
      className="bg-white px-4 py-8 md:py-16"
    >
      <div className="mx-auto flex max-w-5xl flex-col items-start gap-6 rounded-2xl bg-emerald-950 px-6 py-8 text-white md:flex-row md:items-center md:justify-between md:gap-10 md:px-12 md:py-12">
        <div className="max-w-xl">
          <h2
            id="custom-orders"
            className="font-serif text-2xl font-bold leading-tight text-balance md:text-4xl"
          >
            Made to order in Lahore
          </h2>
          <p className="mt-3 text-base leading-relaxed text-emerald-50 md:text-lg">
            Want gifts inside a basket, other colours, or something new? Tell
            us what you have in mind and we will make it for you.
          </p>
          <p className="mt-2 text-sm text-emerald-100/80">{DELIVERY_SUMMARY}</p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto">
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(MESSAGE)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-emerald-950 transition-colors hover:bg-emerald-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-950"
          >
            <MessageCircle size={20} aria-hidden="true" />
            Message us on WhatsApp
          </a>
          <a
            href="/allproducts"
            className="inline-flex min-h-11 items-center justify-center gap-1 rounded-xl px-6 py-2 text-sm font-medium text-emerald-50 hover:text-white"
          >
            See all products <ChevronRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
