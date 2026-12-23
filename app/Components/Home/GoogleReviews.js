import { Star } from "lucide-react";
import { fetchGoogleReviews } from "../../lib/googleReviews";

function Stars({ rating, size = 14 }) {
  return (
    <span className="flex gap-0.5 text-forest-800" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} aria-hidden="true" className={n <= Math.round(rating) ? "fill-current" : "opacity-30"} />
      ))}
    </span>
  );
}

// Real reviews from the shop's Google listing. Hidden until Google answers.
export default async function GoogleReviews() {
  const data = await fetchGoogleReviews();
  if (!data) return null;

  return (
    <section aria-labelledby="reviews" className="bg-sage-100 px-5 py-16 sm:px-8 md:py-20 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <h2 id="reviews" className="font-serif text-3xl font-normal text-forest-800 md:text-[2.6rem]">
            What our customers say
          </h2>
          {data.rating && (
            <p className="mt-3 flex items-center justify-center gap-2 text-sm text-stone-700">
              <Stars rating={data.rating} />
              <span>
                {data.rating.toFixed(1)} on Google
                {data.total ? ` from ${data.total} reviews` : ""}
              </span>
            </p>
          )}
        </div>
        <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {data.reviews.slice(0, 3).map((r, i) => (
            <li key={i} className="flex flex-col rounded-2xl bg-shell p-6">
              <Stars rating={r.rating} />
              <p className="mt-4 line-clamp-6 flex-1 font-serif text-lg italic leading-relaxed text-stone-800">
                {r.text}
              </p>
              <div className="mt-6 flex items-center gap-3">
                <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-blush-200 text-sm text-forest-900">
                  {r.name.charAt(0).toUpperCase()}
                </span>
                <span className="min-w-0 text-sm">
                  {r.profileUrl ? (
                    <a href={r.profileUrl} target="_blank" rel="noopener noreferrer" className="text-stone-800 hover:underline">
                      {r.name}
                    </a>
                  ) : (
                    <span className="text-stone-800">{r.name}</span>
                  )}
                  {r.when && <span className="block text-xs text-stone-500">{r.when}</span>}
                </span>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-center">
          <a
            href={data.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="border-b border-forest-800/40 pb-1 text-[11px] uppercase tracking-[0.18em] text-forest-800 hover:border-forest-800 sm:text-xs"
          >
            See all reviews on Google
          </a>
        </p>
      </div>
    </section>
  );
}
