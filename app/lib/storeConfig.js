// app/lib/storeConfig.js
// One place for store-wide settings used across the site.

/** Shopify API version for both the Storefront and Admin APIs.
 *  Shopify supports each version for about a year, so bump this yearly. */
export const SHOPIFY_API_VERSION = "2026-10";

/** Public address of the website (canonical links, sitemap, robots.txt). */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.rosellestudio.pk";

/** The picture shown when a link is shared (WhatsApp, Facebook) and the page has none of its own.
 *  A page that sets its own openGraph replaces the layout's, so it has to name this too. */
export const SHARE_IMAGE = {
  url: "/og-default.jpg",
  width: 1200,
  height: 630,
  alt: "Roselle Studio - Artificial Flowers Lahore",
};

/** Handle of the Shopify blog shown on the site.
 *  If it doesn't exist, the site falls back to the store's first blog. */
export const BLOG_HANDLE = "news";

/** The shop's WhatsApp number: country code then number, digits only.
 *  Used by the WhatsApp button, the phone tab bar and the product page. */
export const WHATSAPP_NUMBER = "923318416181";

/** The shop's email address, shown in the footer and given to search engines. */
export const SHOP_EMAIL = "official@rosellestudio.pk";

/** The shop's listing on Google Maps (its Google Business Profile). */
export const GOOGLE_MAPS_URL = "https://maps.google.com/?cid=7869702096343719623";

/** The shop's own pages on other sites. The footer shows Facebook and Instagram;
 *  search engines get all of them, so they can tell these pages belong to the shop. */
export const SOCIAL_LINKS = {
  facebook: "https://www.facebook.com/RoselleStudio/",
  instagram: "https://www.instagram.com/rosellestudio.pk/",
  tiktok: "https://www.tiktok.com/@rosellestudioofficial",
  pinterest: "https://www.pinterest.com/rosellestudioofficial/",
  linkedin: "https://www.linkedin.com/company/ros%C3%A9lle-studio",
};

/** Collections shown as cards in the homepage "Featured Collections" section,
 *  in order. Only collections with products are shown: the first four of this
 *  list that have something on sale. */
export const HOME_COLLECTION_CARDS = [
  "bouquets",
  "flower-boxes",
  "gift-sets",
  "vases-and-decor",
  "balloons",
  "birthday",
  "anniversary",
  "wedding",
  "eid-and-ramadan",
  "congratulations",
];

/** Homepage "Shop by occasion" cards, in order: the first four that have
 *  something on sale. Photos come from CATEGORY_PHOTOS. */
export const HOME_OCCASION_CARDS = [
  "gift-sets",
  "birthday",
  "anniversary",
  "wedding",
  "congratulations",
  "thank-you",
  "eid-and-ramadan",
];

/** The photo in the arch at the top of the homepage (in /public). Made with
 *  Google Gemini on the owner's request, 2026-12-23. */
export const HERO_PHOTO = {
  src: "/hero-bouquet.jpg",
  /** Wide version for tablets and computers (1344 x 756), also made with Gemini */
  wideSrc: "/hero-bouquet-wide.jpg",
  alt: "A bouquet of pink peonies and cream roses wrapped in blush paper with a satin bow",
};

/** The product whose photo shows beside "Floral design for spaces and brands". */
export const SPACES_PRODUCT_HANDLE = "red-and-white-roses-in-a-tall-ceramic-vase";

/** What the shop offers businesses and events (owner, 2026-12-23: no rentals). */
export const BUSINESS_SERVICES = [
  "Corporate floral styling",
  "Events and nikah trays",
  "Bulk and seasonal gifting",
];

/** Collections shown as product rows on the homepage, in order.
 *  Collections without products are skipped and the next one fills in. */
export const HOME_PRODUCT_ROWS = [
  "best-sellers",
  "new-arrivals",
  "bouquets",
];

/** Photos for the round "Shop by category" shortcuts, chosen by the owner
 *  over product photos and icons. Free under the Unsplash License (no fee,
 *  no credit needed); the page each came from is noted. A category without
 *  a photo here shows a line icon. */
/** Where to centre a photo in its circle, when the subject is off-centre. */
export const CATEGORY_PHOTO_FOCUS = { birthday: "60% 70%" };

export const CATEGORY_PHOTOS = {
  // unsplash.com/photos/brown-gift-box-with-pink-ribbon-f94JPVrDbnY
  "gift-sets": "https://images.unsplash.com/photo-1513201099705-a9746e1e201f",
  // unsplash.com/photos/chocolate-cake-topped-with-roses-and-doughnuts-PH9ucxgjb-Y
  birthday: "https://images.unsplash.com/photo-1560173045-beaf11c65dce",
  // unsplash.com/photos/vibrant-red-roses-with-a-soft-dark-background-6uSEa2kF_nI
  anniversary: "https://images.unsplash.com/photo-1782760635857-3f86a5e912cc",
  // unsplash.com/photos/white-rose-in-close-up-photography-TKjCUpweWTo
  wedding: "https://images.unsplash.com/photo-1608340097690-31a9135be968",
};

/** Collections never shown as a product row on the homepage. */
export const HOME_HIDDEN_ROWS = ["gift-sets", "birthday"];

/**
 * Where the shop delivers, and what delivery costs there in PKR.
 * To start delivering to another city, add one line to this list, like
 *   { city: "Karachi", province: "Sindh", fee: 350 },
 * Checkout's city list, the cart, the delivery line on each Shopify order and
 * the site's delivery wording all read it. Keep the main city first: its
 * charge is the one shown before a customer has picked a city.
 */
export const DELIVERY_AREAS = [
  { city: "Lahore", province: "Punjab", fee: 200 },
];

/** Delivery charge of the first area, shown before a city is picked. */
export const DELIVERY_FEE = DELIVERY_AREAS[0].fee;

/** True while every area costs the same, so one price can be quoted up front. */
export const DELIVERY_FEE_IS_FLAT = DELIVERY_AREAS.every(
  (area) => area.fee === DELIVERY_FEE
);

/** The delivery area for a city name, or null if the shop doesn't deliver there. */
export function findDeliveryArea(city) {
  const wanted = String(city || "").trim().toLowerCase();
  return (
    DELIVERY_AREAS.find((area) => area.city.toLowerCase() === wanted) || null
  );
}

/** ["Lahore", "Karachi", "Multan"] becomes "Lahore, Karachi and Multan". */
function listInWords(names) {
  if (names.length <= 1) return names[0] || "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** The delivery cities in words: "Lahore", later "Lahore and Karachi". */
export const DELIVERY_CITIES_TEXT = listInWords(
  DELIVERY_AREAS.map((area) => area.city)
);

/** One line for descriptions: "Flat Rs.200 delivery in Lahore". Once charges
 *  differ it reads "Delivery in Lahore (Rs.200) and Karachi (Rs.350)". */
export const DELIVERY_SUMMARY = DELIVERY_FEE_IS_FLAT
  ? `Flat Rs.${DELIVERY_FEE} delivery in ${DELIVERY_CITIES_TEXT}`
  : `Delivery in ${listInWords(
      DELIVERY_AREAS.map((area) => `${area.city} (Rs.${area.fee})`)
    )}`;

/** Product types (the "Product type" field in Shopify) that are artificial
 *  flowers. Only these show the "Care Instructions" list on their page;
 *  balloons, decor and gift sets don't. */
export const FLOWER_PRODUCT_TYPES = ["Bouquet", "Bunch", "Flower Box"];

/** True when a Shopify product type is one of the artificial-flower types. */
export function isFlowerProduct(productType) {
  const wanted = String(productType || "").trim().toLowerCase();
  return FLOWER_PRODUCT_TYPES.some((type) => type.toLowerCase() === wanted);
}

/** Product types that offer "Add gifts inside this basket" on their page.
 *  The basket keeps its price; the shop contacts the customer about the
 *  gifts and their extra cost before making it. */
export const GIFT_PRODUCT_TYPES = ["Gift Set"];

/** Longest note a customer can write about the gifts they want. */
export const GIFT_NOTE_MAX = 300;

/** True when a Shopify product type offers gifts inside. */
export function offersGiftsInside(productType) {
  const wanted = String(productType || "").trim().toLowerCase();
  return GIFT_PRODUCT_TYPES.some((type) => type.toLowerCase() === wanted);
}

/** Shopify collections never listed on the site (menus, filters, sitemap).
 *  "frontpage" is Shopify's built-in "Home page" list, not a real category. */
export const HIDDEN_COLLECTIONS = ["frontpage"];

/** True when a collection should be listed on the site: it has something on
 *  sale and isn't hidden. An empty collection comes back by itself once a
 *  product lands in it. */
export function isListedCollection(collection) {
  return (
    Boolean(collection?.hasProducts) &&
    !HIDDEN_COLLECTIONS.includes(collection?.handle)
  );
}

/** The columns of the Shop menu, in order. Each lists collection handles in
 *  the order they show. Only collections with something on sale appear; a
 *  column with none is left out. A new collection in Shopify that isn't named
 *  here shows at the end of the first column. */
export const SHOP_MENU_GROUPS = [
  {
    title: "Explore",
    handles: [
      "shop-all",
      "new-arrivals",
      "best-sellers",
      "bouquets",
      "bunches",
      "flower-boxes",
      "gift-sets",
      "vases-and-decor",
      "balloons",
      "wholesale",
    ],
  },
  {
    title: "Occasions",
    handles: [
      "birthday",
      "anniversary",
      "wedding",
      "congratulations",
      "thank-you",
      "new-baby",
      "eid-and-ramadan",
      "valentines-day",
    ],
  },
  {
    title: "Budget",
    handles: ["under-rs-1500", "rs-1500-to-2500", "above-rs-2500"],
  },
];

/** Sort listed collections into the Shop menu columns:
 *  [{ title, collections: [...] }], empty columns dropped. */
export function groupShopMenu(collections) {
  const list = (Array.isArray(collections) ? collections : []).filter(
    isListedCollection
  );
  const named = new Set(SHOP_MENU_GROUPS.flatMap((g) => g.handles));
  const groups = SHOP_MENU_GROUPS.map((group, i) => ({
    title: group.title,
    collections: [
      ...group.handles
        .map((handle) => list.find((c) => c.handle === handle))
        .filter(Boolean),
      // Collections not named anywhere go at the end of the first column
      ...(i === 0 ? list.filter((c) => !named.has(c.handle)) : []),
    ],
  }));
  return groups.filter((g) => g.collections.length > 0);
}

/** Where the Shop menu's picture card takes its product from: the first
 *  collection here with something on sale. */
export const SHOP_MENU_FEATURE_FROM = [
  { handle: "best-sellers", label: "Best seller" },
  { handle: "new-arrivals", label: "New arrival" },
];

/** Put the collections named in `handles` first (in that order), followed by the rest. */
export function orderCollections(collections, handles) {
  const list = Array.isArray(collections) ? collections : [];
  const picked = handles
    .map((handle) => list.find((c) => c.handle === handle))
    .filter(Boolean);
  const rest = list.filter((c) => !handles.includes(c.handle));
  return [...picked, ...rest];
}
