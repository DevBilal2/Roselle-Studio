import Link from "next/link";

export const metadata = {
  title: "Page not found | Roselle Studio",
  robots: { index: false },
};

// Shown for any address the site does not have, in place of the plain black default page.
export default function NotFound() {
  return (
    <section className="flex min-h-[60vh] items-center justify-center bg-stone-50 px-6 py-16">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-emerald-800">
          Page not found
        </p>
        <h1 className="mt-3 font-serif text-3xl font-bold text-stone-900 sm:text-4xl">
          This page is not here
        </h1>
        <p className="mt-4 text-base text-stone-600">
          The link may be old or typed wrong. Our flowers are all in the shop.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/allproducts"
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-stone-900 px-6 py-3 font-semibold text-white transition hover:bg-stone-800 touch-manipulation"
          >
            Go to the shop
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-stone-300 bg-white px-6 py-3 font-semibold text-stone-800 transition hover:bg-stone-100 touch-manipulation"
          >
            Home page
          </Link>
        </div>
      </div>
    </section>
  );
}
