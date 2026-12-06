// app/lib/storeConfig.js
// One place for store-wide settings used across the site.

/** Shopify API version for both the Storefront and Admin APIs.
 *  Shopify supports each version for about a year, so bump this yearly. */
export const SHOPIFY_API_VERSION = "2026-10";

/** Public address of the website (canonical links, sitemap, robots.txt). */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.rosellestudio.pk";

/** Handle of the Shopify blog shown on the site.
 *  If it doesn't exist, the site falls back to the store's first blog. */
export const BLOG_HANDLE = "news";

/** Collections shown as cards in the homepage "Featured Collections" section, in order. */
export const HOME_COLLECTION_CARDS = [
  "bouquets",
  "flower-boxes",
  "vases-and-decor",
  "balloons",
];

/** Collections shown as product rows on the homepage, in order.
 *  Collections without products are skipped and the next one fills in. */
export const HOME_PRODUCT_ROWS = [
  "best-sellers",
  "new-arrivals",
  "bouquets",
  "gift-sets",
];

/** Flat delivery charge in PKR, shown in the cart and added to every order. */
export const DELIVERY_FEE = 200;

/** Put the collections named in `handles` first (in that order), followed by the rest. */
export function orderCollections(collections, handles) {
  const list = Array.isArray(collections) ? collections : [];
  const picked = handles
    .map((handle) => list.find((c) => c.handle === handle))
    .filter(Boolean);
  const rest = list.filter((c) => !handles.includes(c.handle));
  return [...picked, ...rest];
}
