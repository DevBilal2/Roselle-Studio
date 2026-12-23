import { DELIVERY_AREAS, DELIVERY_FEE, DELIVERY_FEE_IS_FLAT } from "../../lib/storeConfig";

// The thin green strip above the menu, on every page
export default function AnnouncementBar() {
  const delivery = DELIVERY_FEE_IS_FLAT
    ? `Flat Rs.${DELIVERY_FEE} delivery in ${DELIVERY_AREAS.map((a) => a.city).join(", ")}`
    : `Delivery in ${DELIVERY_AREAS.map((a) => a.city).join(", ")}`;
  return (
    <div className="bg-forest-950 px-4 py-2 text-center text-[11px] uppercase tracking-[0.18em] text-sage-100 sm:text-xs">
      {delivery}
      <span className="hidden sm:inline">
        <span aria-hidden="true" className="mx-3 text-forest-600">·</span>
        Made to order, gift-ready
      </span>
    </div>
  );
}
