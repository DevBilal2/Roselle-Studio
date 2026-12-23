"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import ReviewForm from "./ReviewForm";

function Stars({ value, size = 16 }) {
  return (
    <span className="flex" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          aria-hidden="true"
          className={n <= value ? "fill-amber-400 text-amber-400" : "text-stone-300"}
        />
      ))}
    </span>
  );
}

function monthYear(date) {
  if (!date) return "";
  const d = new Date(date);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

/**
 * Approved reviews for one product, and a "Write a review" button for
 * signed-in customers who bought it. Opening the page with ?review=1 goes
 * straight to the form.
 */
export default function ProductReviews({ productId, handle }) {
  const [reviews, setReviews] = useState(null);
  const [writing, setWriting] = useState(false);
  const [check, setCheck] = useState(null); // answer from ?mine=1

  useEffect(() => {
    let alive = true;
    fetch(`/api/reviews?product=${encodeURIComponent(productId)}`)
      .then((r) => r.json())
      .then((d) => alive && setReviews(d.reviews || []))
      .catch(() => alive && setReviews([]));
    return () => {
      alive = false;
    };
  }, [productId]);

  async function openForm() {
    setWriting(true);
    setCheck({ loading: true });
    try {
      const r = await fetch(`/api/reviews?product=${encodeURIComponent(productId)}&mine=1`);
      setCheck(await r.json());
    } catch {
      setCheck({ error: true });
    }
  }

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("review") === "1") {
      openForm();
      document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const count = reviews?.length || 0;
  const average = count ? reviews.reduce((sum, r) => sum + r.rating, 0) / count : 0;
  const signInHref = `/api/customer/login?return_to=${encodeURIComponent(
    `/products/${handle}?review=1`
  )}`;

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="scroll-mt-28">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <h2 id="reviews-heading" className="font-serif text-3xl text-forest-900">
            Customer reviews
          </h2>
          {count > 0 && (
            <div className="mt-2 flex items-center gap-2 text-sm text-stone-700">
              <Stars value={Math.round(average)} />
              <span>
                {average.toFixed(1)} from {count} review{count > 1 ? "s" : ""}
              </span>
            </div>
          )}
        </div>
        {!writing && (
          <button
            type="button"
            onClick={openForm}
            className="inline-flex min-h-11 items-center rounded-full border border-forest-800 px-6 text-sm font-medium text-forest-800 transition-colors hover:bg-forest-800 hover:text-shell"
          >
            Write a review
          </button>
        )}
      </div>

      {writing && (
        <div className="mt-6 max-w-xl rounded-2xl border border-stone-200 bg-white p-6">
          {check?.loading && <p className="text-sm text-stone-600">Checking your orders...</p>}
          {check?.error && (
            <p className="text-sm text-stone-700">Sorry, we couldn&apos;t check just now. Please try again.</p>
          )}
          {check && check.signedIn === false && (
            <div className="text-sm text-stone-700">
              <p>Reviews come from customers who bought this piece. Please sign in with the email you ordered with.</p>
              <a
                href={signInHref}
                className="mt-4 inline-flex min-h-11 items-center rounded-full bg-forest-800 px-6 font-medium text-shell hover:bg-forest-900"
              >
                Sign in to review
              </a>
              <p className="mt-3 text-xs text-stone-600">Got a review link from us on WhatsApp? Open that link instead; no sign-in needed.</p>
            </div>
          )}
          {check?.signedIn && !check.canReview && (
            <p className="text-sm text-stone-700">
              {check.reason === "reviewed"
                ? "You've already reviewed this. Thank you!"
                : "Only customers who bought this can review it. We couldn't find it in your orders."}
            </p>
          )}
          {check?.signedIn && check.canReview && <ReviewForm productId={productId} />}
        </div>
      )}

      {reviews && count === 0 && !writing && (
        <p className="mt-6 text-sm text-stone-600">No reviews yet.</p>
      )}

      {count > 0 && (
        <ul className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-2">
          {reviews.map((review) => (
            <li key={review.id} className="border-b border-stone-200 pb-6">
              <Stars value={review.rating} />
              <p className="mt-3 whitespace-pre-line leading-relaxed text-stone-800">{review.body}</p>
              <p className="mt-3 text-sm text-stone-600">
                {review.author}
                <span className="mx-2" aria-hidden="true">·</span>
                Bought this
                {review.date && (
                  <>
                    <span className="mx-2" aria-hidden="true">·</span>
                    {monthYear(review.date)}
                  </>
                )}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
