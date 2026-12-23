import { DELIVERY_AREAS } from "../../lib/storeConfig";

// Four short promises under the top section
export default function TrustStrip() {
  const items = [
    "Made to order",
    "Gift-ready presentation",
    "Corporate and bulk styling",
    `Delivery across ${DELIVERY_AREAS[0].city}`,
  ];
  return (
    <section aria-label="Why Rosélle Studio" className="border-b border-stone-200 bg-shell">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-3 px-5 py-5 text-center text-[11px] uppercase tracking-[0.16em] text-forest-800 sm:px-8 md:flex md:justify-between md:text-xs lg:px-12">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
