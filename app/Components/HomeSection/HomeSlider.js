"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Phone,
} from "lucide-react";
import Link from "next/link";

const slides = [
  {
    id: 1,
    image: "/1banner.jpeg",
    buttonText: "Shop",
    buttonLink: "/allproducts",
    isB2B: false,
  },
  {
    id: 2,
    image: "/2ndbanner.jpeg",
    buttonText: "Shop",
    buttonLink: "/allproducts",
    isB2B: false,
  },
  {
    id: 3,
    image: "/3rdbanner.jpeg",
    buttonText: "Shop",
    buttonLink: "/allproducts",
    isB2B: false,
  },
  {
    id: 4,
    image: "/b2b.jpeg",
    buttonText: "Contact Us",
    buttonLink: "/contact",
    isB2B: true,
  },
];

export default function HomeSlider() {
  const [current, setCurrent] = useState(0);
  const touchStartX = useRef(null);

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
  }, []);

  const prev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  }, []);

  useEffect(() => {
    // Defer slider initialization aggressively to avoid blocking initial render
    let intervalId;
    
    const startSlider = () => {
      intervalId = setInterval(next, 6000);
    };

    // Use requestIdleCallback to defer slider start until browser is idle
    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      const idleTimer = requestIdleCallback(startSlider, { timeout: 5000 });
      return () => {
        cancelIdleCallback(idleTimer);
        if (intervalId) {
          clearInterval(intervalId);
        }
      };
    } else {
      // Fallback: start after 3 seconds
      const timer = setTimeout(startSlider, 3000);
      return () => {
        clearTimeout(timer);
        if (intervalId) {
          clearInterval(intervalId);
        }
      };
    }
  }, [next]);

  /* REVERT (boxed hero): outer wrapper
       className="mx-auto w-full max-w-7xl px-2 sm:px-4 md:px-6"
     inner card: rounded-2xl shadow-xl md:rounded-3xl (not rounded-none)
     slide heights: h-[45vh] min-h-[220px] sm:h-[55vh] md:h-[65vh] lg:h-[75vh]
     arrows: left-0 -translate-x-1/2 … md:-translate-x-[55%] (see git history) */
  return (
    <div className="w-full max-w-none">
      <div className="relative">
        {/* Phones: the whole 16:9 picture shows (its words are part of the picture), and a finger swipe changes slides */}
        <div
          className="relative w-full overflow-hidden rounded-none shadow-none"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const moved = e.changedTouches[0].clientX - touchStartX.current;
            touchStartX.current = null;
            if (moved < -40) next();
            else if (moved > 40) prev();
          }}
        >
          <div
            className="flex transition-transform duration-700 ease-in-out"
            style={{ transform: `translateX(-${current * 100}%)` }}
          >
            {slides.map((slide) => (
              <div
                key={slide.id}
                className="relative aspect-[16/9] w-full min-w-full shrink-0 md:aspect-auto md:h-[max(14rem,calc(100dvh-5rem))] md:min-h-[14rem]"
              >
                <Image
                  src={slide.image}
                  alt={`Banner ${slide.id}`}
                  fill
                  className="object-cover"
                  sizes="100vw"
                  priority={slide.id === 1}
                  quality={70}
                />

                <div className="absolute z-10 hidden -translate-x-1/2 translate-y-1/2 md:block md:bottom-[25%] md:left-[25%] md:w-auto md:max-w-none">
                  <Link
                    href={slide.buttonLink}
                    className="flex items-center justify-center gap-1.5 sm:gap-2 px-5 py-2.5 sm:px-6 sm:py-3 md:px-8 md:py-4 bg-stone-800/95 backdrop-blur-sm text-white rounded-full hover:bg-stone-900 transition-all duration-300 shadow-2xl hover:shadow-3xl font-semibold text-sm sm:text-base md:text-lg border-2 border-white/20 hover:scale-105 active:scale-95 md:hover:scale-110 touch-manipulation"
                    aria-label={slide.isB2B ? "Contact us for business inquiries" : "Shop all products"}
                  >
                    {slide.isB2B ? (
                      <Phone className="shrink-0" size={18} aria-hidden="true" />
                    ) : (
                      <ShoppingBag className="shrink-0" size={18} aria-hidden="true" />
                    )}
                    <span>{slide.buttonText}</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={prev}
          aria-label="Previous slide"
          className="absolute left-2 top-1/2 z-20 hidden -translate-y-1/2 sm:block rounded-full border border-stone-200 bg-white/90 p-1.5 shadow-md backdrop-blur-sm transition hover:scale-110 touch-manipulation sm:left-4 sm:p-3 sm:shadow-xl"
        >
          <ChevronLeft className="h-4 w-4 text-stone-900 sm:h-6 sm:w-6" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={next}
          aria-label="Next slide"
          className="absolute right-2 top-1/2 z-20 hidden -translate-y-1/2 sm:block rounded-full border border-stone-200 bg-white/90 p-1.5 shadow-md backdrop-blur-sm transition hover:scale-110 touch-manipulation sm:right-4 sm:p-3 sm:shadow-xl"
        >
          <ChevronRight className="h-4 w-4 text-stone-900 sm:h-6 sm:w-6" aria-hidden="true" />
        </button>
      </div>

      {/* Phones: the slide's button sits under the picture, so it covers none of it */}
      <div className="px-4 pt-4 md:hidden">
        <Link
          href={slides[current].buttonLink}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 px-6 py-3.5 text-base font-semibold text-white shadow-lg transition active:scale-[0.98] touch-manipulation"
          aria-label={slides[current].isB2B ? "Contact us for business inquiries" : "Shop all products"}
        >
          {slides[current].isB2B ? (
            <Phone className="shrink-0" size={18} aria-hidden="true" />
          ) : (
            <ShoppingBag className="shrink-0" size={18} aria-hidden="true" />
          )}
          <span>{slides[current].buttonText}</span>
        </Link>
      </div>

      <div
        className="mt-3 flex justify-center gap-2 px-4 pb-4 sm:mt-4 sm:gap-3"
        role="tablist"
        aria-label="Slide indicators"
      >
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            aria-label={`Go to slide ${i + 1}`}
            aria-selected={i === current}
            role="tab"
            className={`h-2.5 sm:h-3 rounded-full transition-all touch-manipulation min-w-[10px] ${
              i === current ? "w-8 sm:w-10 bg-stone-900" : "w-2.5 sm:w-3 bg-stone-400"
            }`}
          />
        ))}
      </div>
    </div>
  );
}


