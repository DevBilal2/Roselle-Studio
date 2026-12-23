"use client";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useCart } from "@/app/context/CartContext";
import { formatProductPrice } from "@/app/lib/formatProductPrice";
import { DELIVERY_SUMMARY, GIFT_NOTE_MAX, WHATSAPP_NUMBER } from "@/app/lib/storeConfig";
import {
  ShoppingBag,
  Heart,
  Star,
  Truck,
  Shield,
  Leaf,
  ChevronLeft,
  Plus,
  Minus,
  Share2,
  Check,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  Calendar,
  Gift,
} from "lucide-react";

export default function ProductDetail({ product }) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState(
    product.colors?.[0] || "Classic White"
  );
  const [selectedSize, setSelectedSize] = useState(
    product.sizes?.[0] || "Standard"
  );
  const [addedToWishlist, setAddedToWishlist] = useState(false);
  const [activeTab, setActiveTab] = useState("description");
  const [mobileImage, setMobileImage] = useState(0);
  // Gift baskets: "Add gifts inside this basket" and an optional note
  const [giftsInside, setGiftsInside] = useState(false);
  const [giftNote, setGiftNote] = useState("");
  const { addToCart, openCart } = useCart();
  // Shows "Added" on the button for a moment after a click
  const [justAdded, setJustAdded] = useState(false);
  const addedTimer = useRef(null);
  useEffect(() => () => clearTimeout(addedTimer.current), []);
  const images = product.images || [product.image];
  const galleryImages = images.filter(Boolean).length > 0 ? images.filter(Boolean) : [null];

  const reviews = [];

  const handleAddToCart = () => {
    const gift =
      product.offersGifts && giftsInside
        ? { inside: true, note: giftNote.trim().slice(0, GIFT_NOTE_MAX) }
        : null;
    addToCart(product, quantity, "", "", gift);
    // Show it worked: the button says Added and the cart slides open
    setJustAdded(true);
    clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setJustAdded(false), 2000);
    openCart();
  };

  const handleWishlist = () => {
    setAddedToWishlist(!addedToWishlist);
    alert(
      `${product.Heading} ${
        addedToWishlist ? "removed from" : "added to"
      } wishlist!`
    );
  };

  const incrementQuantity = () => setQuantity((prev) => prev + 1);
  const decrementQuantity = () =>
    setQuantity((prev) => (prev > 1 ? prev - 1 : 1));

  // If no product data, show loading/error
  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-stone-500 text-xl">Loading product...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50/30 to-white">
      {/* Back Navigation */}
      <div className="px-4 sm:px-5 lg:px-8 xl:px-[8%] py-1 sm:py-4">
        <a
          href="/allproducts"
          className="inline-flex min-h-10 items-center gap-1 sm:gap-2 text-sm sm:text-base text-stone-600 hover:text-stone-800 transition-colors"
        >
          <ChevronLeft size={20} />
          <span>Back to Products</span>
        </a>
      </div>

      <div className="mx-auto px-0 pb-4 sm:py-4 lg:px-8 lg:py-4 xl:px-[8%]">
        {/* Photo column grows with the screen but stops at about 480px wide, so the photo never takes over the page */}
        <div className="grid grid-cols-1 gap-4 sm:gap-8 lg:grid-cols-[minmax(0,clamp(20rem,34vw,30rem))_minmax(0,1fr)] lg:gap-12 xl:gap-16">
          {/* Phones: swipe sideways through the photos; the counter shows which one you are on */}
          <div className="relative lg:hidden">
            <div
              className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              onScroll={(e) => {
                const el = e.currentTarget;
                const i = Math.round(el.scrollLeft / el.clientWidth);
                if (i !== mobileImage) setMobileImage(i);
              }}
            >
              {galleryImages.map((img, index) => (
                <div
                  key={index}
                  className="relative aspect-[4/5] w-full shrink-0 snap-center overflow-hidden bg-stone-100"
                >
                  {img ? (
                    <Image
                      src={img}
                      alt={`${product.Heading} - ${index + 1}`}
                      fill
                      className="object-cover object-center"
                      sizes="100vw"
                      priority={index === 0}
                      quality={75}
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <span className="text-8xl text-stone-300">🌸</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
            {galleryImages.length > 1 && (
              <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
                {mobileImage + 1} / {galleryImages.length}
              </span>
            )}
            <div className="absolute left-3 top-3 flex flex-col gap-2">
              {product.isNew && (
                <span className="rounded-full border border-emerald-700 bg-emerald-600 px-3 py-1 text-xs font-medium text-white">
                  New Arrival
                </span>
              )}
              {product.bestSeller && (
                <span className="rounded-full border border-amber-700 bg-amber-600 px-3 py-1 text-xs font-medium text-white">
                  Best Seller
                </span>
              )}
              {product.discount && (
                <span className="rounded-full border border-stone-900 bg-stone-800 px-3 py-1 text-xs font-medium text-white">
                  {product.discount}% OFF
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={handleWishlist}
              aria-label={
                addedToWishlist
                  ? `Remove ${product.Heading} from wishlist`
                  : `Add ${product.Heading} to wishlist`
              }
              className="absolute right-3 top-3 rounded-full border border-stone-200 bg-white/90 p-3 shadow-sm backdrop-blur-sm transition-all hover:scale-110 hover:shadow-md"
            >
              <Heart
                size={22}
                aria-hidden="true"
                className={
                  addedToWishlist
                    ? "fill-stone-700 text-stone-700"
                    : "text-stone-600"
                }
              />
            </button>
          </div>

          {/* Desktop: main + thumbnails */}
          <div className="hidden lg:block">
            <div className="relative mb-3 aspect-[3/4] w-full overflow-hidden rounded-2xl bg-stone-100">
              {images[selectedImage] ? (
                <Image
                  src={images[selectedImage]}
                  alt={`${product.Heading} - Image ${selectedImage + 1}`}
                  fill
                  className="object-cover object-center"
                  sizes="(min-width: 1024px) 480px, 100vw"
                  priority
                  quality={75}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-8xl text-stone-300">🌸</div>
                </div>
              )}

              <div className="absolute left-4 top-4 flex flex-col gap-2">
                {product.isNew && (
                  <span className="rounded-full border border-emerald-700 bg-emerald-600 px-3 py-1 text-xs font-medium text-white">
                    New Arrival
                  </span>
                )}
                {product.bestSeller && (
                  <span className="rounded-full border border-amber-700 bg-amber-600 px-3 py-1 text-xs font-medium text-white">
                    Best Seller
                  </span>
                )}
                {product.discount && (
                  <span className="rounded-full border border-stone-900 bg-stone-800 px-3 py-1 text-xs font-medium text-white">
                    {product.discount}% OFF
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleWishlist}
                aria-label={
                  addedToWishlist
                    ? `Remove ${product.Heading} from wishlist`
                    : `Add ${product.Heading} to wishlist`
                }
                className="absolute right-4 top-4 rounded-full border border-stone-200 bg-white/90 p-3 shadow-sm backdrop-blur-sm transition-all hover:scale-110 hover:shadow-md"
              >
                <Heart
                  size={22}
                  aria-hidden="true"
                  className={
                    addedToWishlist
                      ? "fill-stone-700 text-stone-700"
                      : "text-stone-600"
                  }
                />
              </button>
            </div>

            {images.length > 1 && (
              <div className="flex gap-0.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {images.map((img, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setSelectedImage(index)}
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={selectedImage === index}
                    className={`relative h-16 w-16 shrink-0 overflow-hidden transition-all md:h-20 md:w-20 ${
                      selectedImage === index
                        ? "ring-2 ring-stone-800 ring-offset-1"
                        : "opacity-80 hover:opacity-100"
                    }`}
                  >
                    {img ? (
                      <Image
                        src={img}
                        alt={`Thumbnail ${index + 1}`}
                        fill
                        className="object-cover object-center"
                        sizes="80px"
                        loading="lazy"
                        quality={70}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-stone-100">
                        <span className="text-xl text-stone-300">🌸</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info Section: kept to a readable width so it never outweighs the photo */}
          <div className="px-4 sm:px-5 lg:max-w-lg lg:px-0 lg:pt-2">
            {/* Brand & Category */}
            <div className="mb-4">
              <span className="text-sm font-medium text-stone-600 uppercase tracking-wider">
                {product.brand || "Roselle Studio"}
              </span>
              <div className="flex items-center gap-2 mt-1">
                {product.tags?.slice(0, 3).map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-stone-100 text-stone-700 text-xs rounded-full border border-stone-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Product Title */}
            <h1 className="font-serif text-[1.75rem] sm:text-3xl lg:text-[2.25rem] font-normal leading-tight text-balance text-forest-900 mb-3 sm:mb-4">
              {product.Heading}
            </h1>

            {/* Stock */}
            <div className="flex items-center gap-3 mb-6">
              {product.inStock ? (
                <span className="text-emerald-600 font-medium">In Stock</span>
              ) : (
                <span className="text-amber-600 font-medium">Out of Stock</span>
              )}
            </div>

            {/* Price */}
            <div className="mb-6">
              <div className="flex items-baseline gap-3">
                <span className="text-2xl md:text-[1.6rem] font-medium text-stone-800">
                  {formatProductPrice(product)}
                </span>
                {product.originalPrice && (
                  <>
                    <span className="text-xl text-stone-400 line-through">
                      {formatProductPrice({
                        price: product.originalPrice,
                        currency: product.currency,
                      })}
                    </span>
                    {product.discount > 0 && (
                      <span className="px-3 py-1 bg-stone-100 text-stone-700 text-sm font-medium rounded-full border border-stone-200">
                        Save {product.discount}%
                      </span>
                    )}
                  </>
                )}
              </div>
              {product.shipping && (
                <p className="text-stone-500 mt-2">{product.shipping}</p>
              )}
            </div>

            {/* Color Selection */}
            {product.colors && product.colors.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-stone-800 mb-3">
                  Color: <span className="font-normal">{selectedColor}</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-4 py-2 rounded-full border-2 transition-all ${
                        selectedColor === color
                          ? "border-stone-700 bg-stone-50 text-stone-800 font-medium"
                          : "border-stone-300 hover:border-stone-400 text-stone-600"
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-stone-800 mb-3">
                  Size: <span className="font-normal">{selectedSize}</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 rounded-full border-2 transition-all ${
                        selectedSize === size
                          ? "border-stone-700 bg-stone-50 text-stone-800 font-medium"
                          : "border-stone-300 hover:border-stone-400 text-stone-600"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Gift baskets: ask for gifts inside. The price stays the same;
                the shop contacts the customer about the gifts and their cost. */}
            {product.offersGifts && (
              <div
                className={`mb-6 rounded-2xl border-2 p-4 transition-colors ${
                  giftsInside
                    ? "border-rose-300 bg-rose-50/60"
                    : "border-stone-200 bg-white"
                }`}
              >
                <label className="flex cursor-pointer items-start gap-3 touch-manipulation">
                  <input
                    type="checkbox"
                    checked={giftsInside}
                    onChange={(e) => setGiftsInside(e.target.checked)}
                    aria-describedby="gifts-inside-help"
                    className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-stone-400 accent-rose-600"
                  />
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 text-base font-semibold text-stone-800">
                      <Gift size={18} className="text-rose-600" aria-hidden="true" />
                      Add gifts inside this basket
                    </span>
                    <span id="gifts-inside-help" className="mt-1 block text-sm text-stone-600">
                      {giftsInside
                        ? "We'll contact you to ask what you'd like inside and the extra cost, before we make it."
                        : "Want gifts in it? Tick this and we'll contact you about what you'd like."}
                    </span>
                  </span>
                </label>
                {giftsInside && (
                  <div className="mt-4 pl-8">
                    <label
                      htmlFor="gift-note"
                      className="mb-1.5 block text-sm font-medium text-stone-700"
                    >
                      Anything you already have in mind?{" "}
                      <span className="font-normal text-stone-500">(optional)</span>
                    </label>
                    <textarea
                      id="gift-note"
                      value={giftNote}
                      onChange={(e) => setGiftNote(e.target.value.slice(0, GIFT_NOTE_MAX))}
                      maxLength={GIFT_NOTE_MAX}
                      rows={3}
                      className="w-full resize-none rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-base text-stone-800 focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-200"
                    />
                    <p className="mt-1 text-right text-xs text-stone-500">
                      {giftNote.length}/{GIFT_NOTE_MAX}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Quantity */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-stone-800 mb-3">
                Quantity
              </h3>
              <div className="flex items-center border-2 border-stone-300 rounded-full p-1 w-fit">
                <button
                  onClick={decrementQuantity}
                  className="p-3 text-stone-600 hover:text-stone-800 hover:bg-stone-50 rounded-full"
                >
                  <Minus size={20} />
                </button>
                <span className="px-6 text-xl font-semibold text-stone-800 min-w-[60px] text-center">
                  {quantity}
                </span>
                <button
                  onClick={incrementQuantity}
                  className="p-3 text-stone-600 hover:text-stone-800 hover:bg-stone-50 rounded-full"
                >
                  <Plus size={20} />
                </button>
              </div>
            </div>

            {/* Add to Cart Button */}
            <div className="mb-8">
              <button
                onClick={handleAddToCart}
                aria-live="polite"
                className={`w-full py-3.5 text-sm text-white rounded-full transition-all duration-300 shadow-sm hover:shadow-md font-semibold flex items-center justify-center gap-3 border ${
                  justAdded
                    ? "bg-green-800 border-green-900"
                    : "bg-stone-800 hover:bg-stone-900 border-stone-900"
                }`}
              >
                {justAdded ? (
                  <>
                    <Check size={22} aria-hidden="true" />
                    <span>Added to cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag size={22} aria-hidden="true" />
                    <span>Add to Cart • {formatProductPrice(product)}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Tabs Section - Description & Reviews */}
        <div className="mb-16 mt-12 px-5 lg:px-0">
          {/* Tabs Navigation */}
          <div className="flex border-b border-stone-200 mb-8">
            <button
              onClick={() => setActiveTab("description")}
              className={`px-6 py-3 text-lg font-medium transition-colors relative ${
                activeTab === "description"
                  ? "text-stone-800"
                  : "text-stone-500 hover:text-stone-600"
              }`}
            >
              Description
              {activeTab === "description" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-stone-800"></div>
              )}
            </button>
            <button
              onClick={() => setActiveTab("reviews")}
              className={`px-6 py-3 text-lg font-medium transition-colors relative ${
                activeTab === "reviews"
                  ? "text-stone-800"
                  : "text-stone-500 hover:text-stone-600"
              }`}
            >
              Reviews
              {activeTab === "reviews" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-stone-800"></div>
              )}
            </button>
          </div>

          {/* Description Tab Content */}
          {activeTab === "description" && (
            <div className="space-y-8">
              <div>
                <h3 className="text-2xl font-bold text-stone-800 mb-4">
                  Product Details
                </h3>
                {/* Only the product's own description; nothing is made up
                    for a product that has none */}
                {(product.fullDescription || product.description) && (
                  <p className="text-stone-700 leading-relaxed text-lg">
                    {product.fullDescription || product.description}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-xl font-semibold text-stone-800 mb-3">
                    Delivery and Payment
                  </h4>
                  <ul className="space-y-3">
                    {[
                      DELIVERY_SUMMARY,
                      "Pay by Cash on Delivery or bank transfer",
                      "Questions before ordering? Message us on WhatsApp",
                    ].map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <Check
                          className="text-emerald-600 mt-1 flex-shrink-0"
                          size={20}
                        />
                        <span className="text-stone-700">{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Written for artificial flowers, so only flower products
                    (bouquets, bunches, flower boxes) show it */}
                {product.isFlower && (
                  <div>
                    <h4 className="text-xl font-semibold text-stone-800 mb-3">
                      Care Instructions
                    </h4>
                    <ul className="space-y-3">
                      <li className="flex items-start gap-2">
                        <span className="text-stone-600 font-medium">🧹</span>
                        <span className="text-stone-700">
                          Dust gently with a soft cloth
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-stone-600 font-medium">☀️</span>
                        <span className="text-stone-700">
                          Avoid direct sunlight to prevent fading
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-stone-600 font-medium">🏠</span>
                        <span className="text-stone-700">
                          Store in a dry place
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-stone-600 font-medium">✨</span>
                        <span className="text-stone-700">
                          No watering needed — lasts for years
                        </span>
                      </li>
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Reviews Tab Content */}
          {activeTab === "reviews" && (
            <div>
              <h3 className="text-2xl font-bold text-stone-800 mb-4">
                Customer Reviews
              </h3>
              {reviews.length > 0 ? (
                <>
                  <div className="space-y-6">
                    {reviews.map((review) => (
                      <div
                        key={review.id}
                        className="bg-white rounded-2xl p-6 border border-stone-200"
                      >
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gradient-to-r from-stone-100 to-amber-100 rounded-full flex items-center justify-center border border-stone-200">
                              <span className="text-stone-700 font-semibold">
                                {review.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </span>
                            </div>
                            <div>
                              <h4 className="font-semibold text-stone-800">
                                {review.name}
                              </h4>
                              <div className="flex items-center gap-2 mt-1">
                                <div className="flex">
                                  {[...Array(5)].map((_, i) => (
                                    <Star
                                      key={i}
                                      size={14}
                                      className={`${
                                        i < review.rating
                                          ? "fill-amber-400 text-amber-400"
                                          : "text-stone-300"
                                      }`}
                                    />
                                  ))}
                                </div>
                                <span className="text-stone-500 text-sm">
                                  {review.date}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <p className="text-stone-700 leading-relaxed">
                          {review.comment}
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-stone-600 py-8">
                  No reviews yet. Be the first to leave a review after your purchase!
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Phones: price and Add to cart stay at the bottom of the screen while you read.
          The WhatsApp button opens a chat that already names this product. */}
      <div className="fixed inset-x-0 bottom-0 z-[999] flex items-center gap-3 border-t border-stone-200 bg-white/95 px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur-md md:hidden">
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi, I'd like to ask about ${product.Heading}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Ask about this on WhatsApp"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white touch-manipulation"
        >
          <MessageCircle size={20} aria-hidden="true" />
        </a>
        <div className="min-w-0">
          <p className="text-xs text-stone-500">Price</p>
          <p className="truncate text-base font-bold text-stone-900">{formatProductPrice(product)}</p>
        </div>
        <button
          type="button"
          onClick={handleAddToCart}
          aria-live="polite"
          className={`ml-auto flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full px-4 font-semibold text-white touch-manipulation transition-colors ${
            justAdded ? "bg-green-800" : "bg-stone-900 active:bg-stone-800"
          }`}
        >
          {justAdded ? (
            <Check size={18} aria-hidden="true" />
          ) : (
            <ShoppingBag size={18} aria-hidden="true" />
          )}
          {justAdded ? "Added" : "Add to cart"}
        </button>
      </div>
    </div>
  );
}
