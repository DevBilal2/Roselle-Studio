import Hero from "./Components/Home/Hero";
import TrustStrip from "./Components/Home/TrustStrip";
import ShopByOccasion from "./Components/Home/ShopByOccasion";
import NewArrivals from "./Components/Home/NewArrivals";
import SpacesAndBrands from "./Components/Home/SpacesAndBrands";
import Journal from "./Components/Home/Journal";
import GoogleReviews from "./Components/Home/GoogleReviews";
import {
  DELIVERY_AREAS,
  DELIVERY_CITIES_TEXT,
  GOOGLE_MAPS_URL,
  SHARE_IMAGE,
  SHOP_EMAIL,
  SITE_URL,
  SOCIAL_LINKS,
  WHATSAPP_NUMBER,
} from "./lib/storeConfig";

export const metadata = {
  title: "Artificial Flowers Lahore | Bouquets, Bunches, Decor & Wholesale Pakistan",
  description:
    `Roselle Studio Lahore – best artificial flowers, bouquets, bunches, decoration pieces & balloons in Pakistan. Shop online or order wholesale. Delivery in ${DELIVERY_CITIES_TEXT}.`,
  openGraph: {
    title: "Artificial Flowers Lahore | Bouquets, Decor & Wholesale | Roselle Studio",
    description:
      "Shop artificial flower bouquets, bunches, home decor & balloons. Wholesale artificial flowers in Lahore & Pakistan.",
    url: "/",
    images: [SHARE_IMAGE],
  },
};

// Who the shop is, for search engines: its name, contact details, where it
// delivers, and its Google Maps listing and social pages, so Google can tell
// that they and this website are the same shop.
const shopJsonLd = {
  "@context": "https://schema.org",
  "@type": "OnlineStore",
  "@id": `${SITE_URL}/#shop`,
  name: "Roselle Studio",
  alternateName: "Rosélle Studio",
  url: SITE_URL,
  logo: `${SITE_URL}/image.png`,
  image: `${SITE_URL}${SHARE_IMAGE.url}`,
  description: `Artificial flower shop in Lahore: bouquets, flower bunches, flower boxes, gift sets and decor pieces. Delivery in ${DELIVERY_CITIES_TEXT}, and wholesale orders for businesses.`,
  telephone: `+${WHATSAPP_NUMBER}`,
  email: SHOP_EMAIL,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Lahore",
    addressRegion: "Punjab",
    addressCountry: "PK",
  },
  areaServed: DELIVERY_AREAS.map((area) => ({ "@type": "City", name: area.city })),
  sameAs: [GOOGLE_MAPS_URL, ...Object.values(SOCIAL_LINKS)],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(shopJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <main>
        <Hero />
        <TrustStrip />
        <ShopByOccasion />
        <NewArrivals />
        <SpacesAndBrands />
        <Journal />
        <GoogleReviews />
      </main>
    </>
  );
}
