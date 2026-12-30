import Link from "next/link";
import { SHOP_EMAIL, WHATSAPP_NUMBER } from "../../lib/storeConfig";

/** The shared layout of the shop's policy pages.
 *  sections: [{ title, body: [text, ...] }] */
export default function PolicyPage({ title, intro, updated, sections }) {
  return (
    <div className="bg-shell px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <article className="max-w-2xl">
          <h1 className="font-serif text-4xl text-forest-900 sm:text-5xl">{title}</h1>
          <p className="mt-4 text-base leading-relaxed text-stone-700">{intro}</p>
          <p className="mt-2 text-sm text-stone-600">Last updated: {updated}</p>

          {sections.map((section) => (
            <section key={section.title} className="mt-9">
              <h2 className="font-serif text-2xl text-forest-900">{section.title}</h2>
              {section.body.map((text) => (
                <p key={text} className="mt-3 text-base leading-relaxed text-stone-700">{text}</p>
              ))}
            </section>
          ))}

          <section className="mt-9">
            <h2 className="font-serif text-2xl text-forest-900">Questions?</h2>
            <p className="mt-3 text-base leading-relaxed text-stone-700">
              Message us on{" "}
              <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" className="font-medium text-forest-800 underline underline-offset-4">WhatsApp</a>{" "}
              or email{" "}
              <a href={`mailto:${SHOP_EMAIL}`} className="break-all font-medium text-forest-800 underline underline-offset-4">{SHOP_EMAIL}</a>.
            </p>
          </section>

          <nav aria-label="Policies" className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-stone-200 pt-6 text-sm text-forest-800">
            <Link href="/exchange-policy" className="underline underline-offset-4">Returns and exchanges</Link>
            <Link href="/terms" className="underline underline-offset-4">Terms of service</Link>
            <Link href="/privacy-policy" className="underline underline-offset-4">Privacy policy</Link>
          </nav>
        </article>
      </div>
    </div>
  );
}
