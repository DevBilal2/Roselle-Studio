// app/review/[order]/[code]/page.js
// The private review link the shop sends on WhatsApp. No sign-in needed:
// the code is checked against the order in Shopify.
import Image from "next/image";
import Link from "next/link";
import ReviewForm from "../../../Components/Reviews/ReviewForm";
import { checkReviewLink } from "../../../lib/reviews";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Review your order",
  robots: { index: false, follow: false },
};

const MESSAGES = {
  used: {
    title: "Already reviewed",
    text: "This product has already been reviewed with this link. Thank you!",
  },
  expired: {
    title: "This link has run out",
    text: "Review links last 60 days. Message us on WhatsApp and we'll send a new one.",
  },
  missing: {
    title: "This link doesn't work",
    text: "Please check you opened the whole link, or message us on WhatsApp.",
  },
};

export default async function ReviewLinkPage({ params }) {
  const { order, code } = await params;
  let result;
  try {
    result = await checkReviewLink(order, code);
  } catch (error) {
    console.error("Review link check failed:", error);
    result = { ok: false, reason: "error" };
  }

  const product = result.product;
  const image = product?.featuredMedia?.preview?.image;

  return (
    <main className="mx-auto max-w-2xl px-5 py-12 sm:py-16">
      {product && (
        <div className="flex items-center gap-4">
          {image?.url && (
            <div className="relative h-24 w-[4.5rem] shrink-0 overflow-hidden rounded-xl bg-shell-deep">
              <Image src={image.url} alt={image.altText || product.title} fill sizes="72px" className="object-cover" />
            </div>
          )}
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-stone-600">Your order</p>
            <p className="mt-1 font-serif text-2xl leading-tight text-forest-900">{product.title}</p>
          </div>
        </div>
      )}

      {result.ok ? (
        <>
          <h1 className="mt-8 font-serif text-4xl text-forest-900">How did we do?</h1>
          <p className="mt-2 text-stone-700">
            A few honest words help other people choose. It shows on the website once we have read it.
          </p>
          <div className="mt-8">
            <ReviewForm link={{ order, code }} />
          </div>
        </>
      ) : (
        <div className="mt-8">
          <h1 className="font-serif text-3xl text-forest-900">
            {(MESSAGES[result.reason] || { title: "Something went wrong" }).title}
          </h1>
          <p className="mt-3 text-stone-700">
            {(MESSAGES[result.reason] || { text: "Please try again in a moment." }).text}
          </p>
          <Link
            href={product ? `/products/${product.handle}` : "/allproducts"}
            className="mt-6 inline-flex min-h-11 items-center rounded-full border border-forest-800 px-6 text-sm font-medium text-forest-800 hover:bg-forest-800 hover:text-shell"
          >
            {product ? "See the product" : "Browse the shop"}
          </Link>
        </div>
      )}
    </main>
  );
}
