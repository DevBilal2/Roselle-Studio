import React from "react";
import { fetchShopifyCollections } from "../../lib/shopify";
import { HOME_COLLECTION_CARDS, orderCollections } from "../../lib/storeConfig";
import Image from "next/image";
import { ArrowRight, ChevronRight } from "lucide-react";

export default async function CollectionsSection() {
  // Fetch with timeout to prevent blocking server response
  const collections = await Promise.race([
    fetchShopifyCollections(50),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Timeout")), 5000)
    ),
  ]).catch(() => []); // Return empty array on timeout/error

  // Show the four collections chosen in storeConfig (others fill in if missing)
  const collectionData = orderCollections(
    collections,
    HOME_COLLECTION_CARDS
  ).slice(0, 4);

  return (
    <section className="py-12 md:py-20 bg-gradient-to-b from-stone-50 to-white">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8 md:mb-16">
          <h2 className="text-3xl sm:text-4xl md:text-6xl font-serif font-bold text-stone-900 mb-3 md:mb-6">
            Featured Collections
          </h2>
          <p className="text-stone-600 text-base md:text-xl max-w-3xl mx-auto">
            Explore our most beautiful floral collections
          </p>
        </div>

        {/* Collections grid: two side by side on phones, four in a row on wide screens */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8 max-w-7xl mx-auto">
          {collectionData.map((collection) => {
            // Get the collection handle for the URL parameter
            const collectionHandle =
              collection.handle || collection.id.toString();

            return (
              <div key={collection.id} className="group">
                {/* Collection Card */}
                <a
                  href={`/collections/${collectionHandle}`}
                  className="block relative aspect-[4/5] md:aspect-auto md:h-96 rounded-xl md:rounded-2xl overflow-hidden shadow-md md:shadow-xl hover:shadow-2xl transition-all duration-500 md:hover:-translate-y-2"
                >
                  {/* Background Image/Color */}
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-900 to-emerald-700">
                    {/* Collection Image */}
                    {collection.image ? (
                      <Image
                        src={collection.image}
                        alt={collection.altText || collection.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 1024px) 50vw, 25vw"
                        loading={collection.id === 1 ? "eager" : "lazy"}
                        priority={collection.id === 1}
                        quality={70}
                        placeholder="blur"
                        blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
                      />
                    ) : (
                      /* Fallback icon if no image */
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-5xl md:text-7xl opacity-60">
                          {getCollectionIcon(collection.title)}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Dark fade at the bottom so the white name can always be read */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"></div>

                  {/* Text Content */}
                  <div className="absolute inset-0 flex flex-col justify-end p-3 sm:p-5 md:p-8">
                    <h3 className="text-base sm:text-xl md:text-3xl font-bold leading-tight text-white md:mb-2">
                      {collection.title}
                    </h3>
                    <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-white/90 md:hidden">
                      Shop now <ChevronRight size={14} aria-hidden="true" />
                    </span>
                  </div>

                  {/* Hover Overlay (mouse only) */}
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden md:flex items-center justify-center">
                    <div className="px-6 py-3 bg-white text-stone-900 font-semibold rounded-full flex items-center gap-2">
                      Shop Now
                      <ArrowRight size={18} />
                    </div>
                  </div>
                </a>
              </div>
            );
          })}
        </div>

        {/* CTA Section */}
        <div className="mt-10 md:mt-20 text-center">
          <div className="inline-flex w-full flex-col items-center gap-4 md:w-auto md:gap-6">
            <p className="text-stone-700 text-base md:text-lg">
              Discover our complete collection
            </p>
            <a
              href="/allproducts"
              className="inline-flex w-full items-center justify-center gap-3 px-6 py-3.5 md:w-auto md:gap-4 md:px-10 md:py-5 bg-stone-900 text-white rounded-xl hover:bg-stone-800 transition-all duration-300 shadow-lg md:shadow-2xl hover:shadow-3xl text-base md:text-xl font-semibold group"
            >
              View All Products
              <ChevronRight
                size={24}
                className="group-hover:translate-x-2 transition-transform"
              />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

// Helper function for icons
function getCollectionIcon(title) {
  const titleLower = title.toLowerCase();
  if (titleLower.includes("Men")) return "💍";
  if (titleLower.includes("women")) return "🌸";
  if (titleLower.includes("attar")) return "💎";
  if (titleLower.includes("aspire")) return "✨";
  if (titleLower.includes("home")) return "🏠";
  if (titleLower.includes("gift")) return "🎁";
  if (titleLower.includes("anniversary")) return "❤️";
  if (titleLower.includes("office")) return "💼";
  return "🌺";
}
