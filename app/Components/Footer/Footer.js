import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Facebook, Instagram } from "lucide-react";

const navLinkClass =
  "inline-flex min-h-10 items-center text-stone-600 touch-manipulation transition-colors hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2 rounded-sm py-2";

export const Footer = () => {
  return (
    <footer className="w-full border-t border-stone-200 bg-stone-50/80 px-6 pt-12 pb-24 text-stone-800 sm:px-8 md:pb-12 lg:px-10 lg:py-14 xl:px-[8%]">
      <div className="w-full max-w-none">
        {/* Brand */}
        <div className="flex items-start gap-4">
          <Image
            src="/image.png"
            alt="Rosélle Studio"
            width={44}
            height={44}
            className="h-11 w-11 shrink-0 object-contain"
            unoptimized
          />
          <div className="min-w-0 pt-0.5">
            <p className="text-lg font-semibold text-stone-900 sm:text-xl">
              Rosélle Studio
            </p>
            <p className="mt-1 w-full text-xs leading-relaxed text-stone-600 sm:text-sm">
              Artificial flowers, bouquets, and decor. Lahore, Pakistan.
            </p>
          </div>
        </div>

        {/* Nav: one compact row, wraps cleanly on narrow screens */}
        <nav
          className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-stone-200/80 pb-6 text-xs font-medium sm:gap-x-4 sm:text-sm"
          aria-label="Footer"
        >
          {[
            { href: "/", label: "Home" },
            { href: "/allproducts", label: "Shop" },
            { href: "/blogpage", label: "Blog" },
            { href: "/contact", label: "Contact" },
          ].map((item, i) => (
            <React.Fragment key={item.href}>
              {i > 0 && (
                <span className="select-none text-stone-300" aria-hidden>
                  ·
                </span>
              )}
              <Link href={item.href} className={navLinkClass}>
                {item.label}
              </Link>
            </React.Fragment>
          ))}
        </nav>

        {/* Contact (stacked) + Facebook & Instagram — single divider is nav border-b above */}
        <div className="mt-8">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between sm:gap-10">
            <div className="flex flex-col items-start text-left text-sm text-stone-800">
              <a
                href="tel:+923436951448"
                className="min-h-10 font-medium touch-manipulation hover:text-stone-900 inline-flex items-center"
              >
                +92 343 6951448
              </a>
              <a
                href="mailto:official@rosellestudio.pk"
                className="min-h-10 break-all font-medium touch-manipulation hover:text-stone-900 inline-flex items-center"
              >
                official@rosellestudio.pk
              </a>
              <span className="min-h-10 font-medium inline-flex items-center">Lahore, Pakistan</span>
            </div>

            <div className="flex shrink-0 items-center justify-start gap-3 sm:justify-end">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1877F2] text-white shadow-md transition-transform hover:scale-105 hover:shadow-lg"
              >
                <Facebook size={20} strokeWidth={2} aria-hidden />
              </a>
              <a
                href="https://www.instagram.com/rosellestudioofficial/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white shadow-md transition-transform hover:scale-105 hover:shadow-lg"
              >
                <Instagram size={20} strokeWidth={2} aria-hidden />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-10 flex flex-col gap-4 border-t border-stone-200 pt-8 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between sm:text-sm">
          <p>© {new Date().getFullYear()} Rosélle Studio. All rights reserved.</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <a
              href="#"
              className="inline-flex min-h-10 items-center touch-manipulation hover:text-stone-800"
            >
              Privacy
            </a>
            <a
              href="#"
              className="inline-flex min-h-10 items-center touch-manipulation hover:text-stone-800"
            >
              Terms
            </a>
            <a
              href="#"
              className="inline-flex min-h-10 items-center touch-manipulation hover:text-stone-800"
            >
              Shipping
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
