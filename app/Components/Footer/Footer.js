import Link from "next/link";
import { SHOP_EMAIL, SOCIAL_LINKS, WHATSAPP_NUMBER } from "../../lib/storeConfig";

// "923318416181" -> "+92 331 8416181"
const PHONE_SHOWN = `+${WHATSAPP_NUMBER.slice(0, 2)} ${WHATSAPP_NUMBER.slice(2, 5)} ${WHATSAPP_NUMBER.slice(5)}`;

const linkClass =
  "inline-flex min-h-9 items-center text-sm text-sage-100/90 transition-colors hover:text-shell focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-200 rounded-sm";

function Heading({ children }) {
  return <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-sage-200/80">{children}</p>;
}

export const Footer = () => {
  return (
    <footer className="bg-forest-900 px-5 pt-14 pb-8 text-shell sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <p className="font-serif text-3xl">Rosélle Studio</p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-sage-100/80">
              Artificial flowers, bouquets and decor. Floral gifts arranged by
              hand, made to order in Lahore.
            </p>
          </div>

          <nav aria-label="Footer">
            <Heading>Explore</Heading>
            <ul>
              <li><Link href="/allproducts" className={linkClass}>Shop</Link></li>
              <li><Link href="/blogpage" className={linkClass}>Journal</Link></li>
              <li><Link href="/contact" className={linkClass}>Corporate</Link></li>
              <li><Link href="/contact" className={linkClass}>Contact</Link></li>
            </ul>
          </nav>

          <nav aria-label="Help">
            <Heading>Help</Heading>
            <ul>
              <li><Link href="/exchange-policy" className={linkClass}>Returns and exchanges</Link></li>
              <li><Link href="/terms" className={linkClass}>Terms of service</Link></li>
              <li><Link href="/privacy-policy" className={linkClass}>Privacy policy</Link></li>
            </ul>
          </nav>

          <div>
            <Heading>Contact</Heading>
            <ul>
              <li><a href={`tel:+${WHATSAPP_NUMBER}`} className={linkClass}>{PHONE_SHOWN}</a></li>
              <li><a href={`mailto:${SHOP_EMAIL}`} className={`${linkClass} break-all`}>{SHOP_EMAIL}</a></li>
              <li><span className="inline-flex min-h-9 items-center text-sm text-sage-100/90">Lahore, Pakistan</span></li>
            </ul>
            <div className="mt-2 flex gap-5">
              <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer" className={`${linkClass} underline underline-offset-4 decoration-sage-200/40`}>Instagram</a>
              <a href={SOCIAL_LINKS.facebook} target="_blank" rel="noopener noreferrer" className={`${linkClass} underline underline-offset-4 decoration-sage-200/40`}>Facebook</a>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-sage-200/15 pt-6 text-xs text-sage-200/70">
          <p>© {new Date().getFullYear()} Rosélle Studio. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
