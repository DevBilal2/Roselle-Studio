import dynamic from "next/dynamic";
import { Suspense } from "react";
import HomeSection from "./Components/HomeSection/HomeSection";
// import Contact from "./contact/Contact";
import NavBarScrollEffect from "./Components/Navbar/NavBarScrollEffect";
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
// import CategoryNav from "./Components/CatogaryNav";

// Loading skeleton for CompaniesSection
function CompaniesSectionSkeleton() {
  return (
    <>
    {/* Phones: placeholder for the round category row */}
    <div className="bg-white px-4 pt-6 pb-5 md:hidden">
      <div className="mb-4 h-6 w-40 animate-pulse rounded bg-stone-200"></div>
      <div className="flex gap-4 overflow-hidden">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex shrink-0 flex-col items-center gap-2">
            <div className="h-[4.5rem] w-[4.5rem] animate-pulse rounded-full bg-stone-200"></div>
            <div className="h-3 w-12 animate-pulse rounded bg-stone-200"></div>
          </div>
        ))}
      </div>
    </div>
    <div className="hidden md:block py-20 bg-gradient-to-b from-stone-50 to-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <div className="h-12 bg-stone-200 rounded-lg w-64 mx-auto mb-6 animate-pulse"></div>
          <div className="h-6 bg-stone-200 rounded w-96 mx-auto animate-pulse"></div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8 max-w-7xl mx-auto">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="aspect-[4/5] md:aspect-auto md:h-96 bg-stone-200 rounded-xl md:rounded-2xl animate-pulse"></div>
          ))}
        </div>
      </div>
    </div>
    </>
  );
}

// Lazy load below-the-fold components for mobile (still lazy-loaded, just without ssr: false)
const CompaniesSection = dynamic(
  () => import("./Components/CompaniesSection/CompaniesSection"),
  { loading: () => <CompaniesSectionSkeleton /> }
);

// Services loading skeleton
function ServicesSkeleton() {
  return (
    <div className="py-20 bg-gradient-to-b from-stone-50 to-white">
      <div className="container mx-auto px-4">
        <div className="h-12 bg-stone-200 rounded-lg w-64 mx-auto mb-12 animate-pulse"></div>
      </div>
    </div>
  );
}

// Split Services component - defer loading for mobile
const Services = dynamic(() => import("./Components/ServiceSection/Services"), {
  loading: () => <ServicesSkeleton />,
});

const CompactBlogSection = dynamic(
  () => import("./Components/compactblogsection"),
  {
    loading: () => (
      <div className="py-12 px-5 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="h-10 bg-stone-200 rounded-lg w-48 mb-8 animate-pulse"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-64 bg-stone-200 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        </div>
      </div>
    ),
  }
);

const Testimonials = dynamic(() => import("./Components/Testimonials"), {
  loading: () => (
    <div className="py-20 bg-gradient-to-b from-white to-stone-50">
      <div className="container mx-auto px-4">
        <div className="h-12 bg-stone-200 rounded-lg w-64 mx-auto mb-12 animate-pulse"></div>
      </div>
    </div>
  ),
});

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
      {/* <NavBarScrollEffect /> */}
      {/* <CategoryNav /> */}
      <main>
        <HomeSection />
        {/* Use Suspense to prevent blocking - page renders immediately */}
        <Suspense fallback={<CompaniesSectionSkeleton />}>
          <CompaniesSection />
        </Suspense>
        <Services />
        <CompactBlogSection />
        {/* <Contact /> */}
        <Testimonials />
      </main>
      {/* <Footer /> */}
    </>
  );
}
