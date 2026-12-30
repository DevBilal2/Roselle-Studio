import Link from "next/link";
import { ChevronDown, Mail, MessageCircle } from "lucide-react";
import { SHOP_EMAIL, WHATSAPP_NUMBER } from "../../lib/storeConfig";

const POLICIES = [
  { href: "/exchange-policy", label: "Returns and exchanges" },
  { href: "/terms", label: "Terms of service" },
  { href: "/privacy-policy", label: "Privacy policy" },
];

const focusRing =
  "rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600";

const toId = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-");

function Contents({ sections }) {
  return (
    <ol className="space-y-1">
      {sections.map((section, i) => (
        <li key={section.title}>
          <a href={`#${toId(section.title)}`} className={`flex gap-3 py-1.5 text-sm leading-snug text-stone-700 transition-colors hover:text-forest-800 ${focusRing}`}>
            <span className="w-4 shrink-0 tabular-nums text-stone-500">{i + 1}</span>
            {section.title}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** The shared layout of the shop's policy pages.
 *  path: this page's address, marked in the row of policies
 *  facts: optional [{ label, value }], the main rules at a glance
 *  sections: [{ title, body: [text or JSX, ...], steps: [{ title, text }] }] */
export default function PolicyPage({ path, title, intro, updated, facts, sections }) {
  return (
    <div className="bg-shell">
      <header className="bg-forest-900 px-5 pb-10 pt-10 text-shell sm:px-8 sm:pb-14 sm:pt-14 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-balance font-serif text-4xl sm:text-5xl lg:text-6xl">{title}</h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-sage-100 sm:text-lg">{intro}</p>
          <p className="mt-5 text-sm text-sage-200">Last updated {updated}</p>
        </div>
      </header>

      <nav aria-label="Policies" className="border-b border-stone-200 px-5 sm:px-8 lg:px-12">
        <ul className="scrollbar-hide mx-auto flex max-w-7xl gap-7 overflow-x-auto">
          {POLICIES.map((policy) => {
            const current = policy.href === path;
            return (
              <li key={policy.href} className="shrink-0">
                <Link
                  href={policy.href}
                  aria-current={current ? "page" : undefined}
                  className={`block border-b-2 py-4 text-sm transition-colors ${focusRing} ${
                    current
                      ? "border-forest-800 font-medium text-forest-900"
                      : "border-transparent text-stone-600 hover:text-forest-800"
                  }`}
                >
                  {policy.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-5 py-10 sm:px-8 sm:py-14 lg:px-12 lg:py-16">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-14 xl:grid-cols-[13rem_minmax(0,1fr)_18rem] xl:gap-16">
          <nav aria-label="On this page" className="hidden lg:block">
            <div className="sticky top-8">
              <p className="mb-3 text-sm font-medium text-forest-900">On this page</p>
              <Contents sections={sections} />
            </div>
          </nav>

          <article className="min-w-0 max-w-2xl">
            <details className="group mb-10 rounded-xl border border-stone-200 bg-white lg:hidden">
              <summary className={`flex cursor-pointer list-none items-center justify-between px-4 py-3.5 text-sm font-medium text-forest-900 [&::-webkit-details-marker]:hidden ${focusRing}`}>
                On this page
                <ChevronDown size={18} aria-hidden="true" className="transition-transform group-open:rotate-180" />
              </summary>
              <nav aria-label="On this page" className="px-4 pb-3">
                <Contents sections={sections} />
              </nav>
            </details>

            {facts && (
              <dl className="mb-12 grid rounded-2xl bg-shell-deep px-5 sm:grid-cols-3 sm:px-0 sm:py-6">
                {facts.map((fact) => (
                  <div key={fact.label} className="border-b border-stone-300/60 py-4 last:border-b-0 sm:border-b-0 sm:border-l sm:px-6 sm:py-0 sm:first:border-l-0">
                    <dt className="text-sm text-stone-600">{fact.label}</dt>
                    <dd className="mt-1 font-serif text-2xl lining-nums leading-tight text-forest-900">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {sections.map((section, i) => (
              <section
                key={section.title}
                id={toId(section.title)}
                aria-labelledby={`${toId(section.title)}-title`}
                className="scroll-mt-24 border-t border-stone-200 py-8 first-of-type:border-t-0 first-of-type:pt-0 last:pb-0 lg:scroll-mt-8"
              >
                <h2 id={`${toId(section.title)}-title`} className="font-serif text-2xl lining-nums text-forest-900 sm:text-[1.75rem]">
                  {i + 1}. {section.title}
                </h2>
                {(section.body || []).map((text, n) => (
                  <p key={n} className="mt-3 text-base leading-7 text-stone-700">{text}</p>
                ))}
                {section.steps && (
                  <ol className="mt-5 space-y-5">
                    {section.steps.map((step, n) => (
                      <li key={step.title} className="flex gap-4">
                        <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-forest-800 text-sm font-medium text-shell">{n + 1}</span>
                        <div className="pt-1">
                          <p className="font-medium text-forest-900">{step.title}</p>
                          <p className="mt-1 text-base leading-7 text-stone-700">{step.text}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            ))}
          </article>

          <aside aria-label="Contact us" className="max-w-2xl lg:col-start-2 xl:col-start-3">
            <div className="rounded-2xl bg-shell-deep p-6 xl:sticky xl:top-8">
              <p className="font-serif text-2xl text-forest-900">Need help?</p>
              <p className="mt-2 text-sm leading-relaxed text-stone-700">
                Send us a message with your order number and we will help you.
              </p>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 flex min-h-11 items-center justify-center gap-2 rounded-full bg-forest-800 px-5 text-sm font-medium text-shell transition-colors hover:bg-forest-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-2"
              >
                <MessageCircle size={17} aria-hidden="true" />
                Message on WhatsApp
              </a>
              <a href={`mailto:${SHOP_EMAIL}`} className={`mt-3 flex min-h-11 items-center justify-center gap-2 text-sm text-forest-800 hover:underline underline-offset-4 ${focusRing}`}>
                <Mail size={16} aria-hidden="true" />
                {SHOP_EMAIL}
              </a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
