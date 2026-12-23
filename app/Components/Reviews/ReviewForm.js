"use client";

import { useState } from "react";
import { Star } from "lucide-react";

const LABELS = ["", "Poor", "Not great", "Good", "Very good", "Loved it"];

/**
 * Stars, a few lines and a first name. Sends to /api/reviews.
 * `link` = { order, code } for a private link; otherwise `productId` for a
 * signed-in buyer.
 */
export default function ReviewForm({ productId, link, onDone }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [body, setBody] = useState("");
  const [author, setAuthor] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState({ sending: false, error: "", sent: false });

  async function send(event) {
    event.preventDefault();
    if (!rating) {
      setState({ sending: false, error: "Please choose your stars.", sent: false });
      return;
    }
    setState({ sending: true, error: "", sent: false });
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating,
          body,
          author,
          website,
          ...(link ? { order: link.order, code: link.code } : { product: productId }),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setState({ sending: false, error: data.error || "Sorry, that didn't work.", sent: false });
        return;
      }
      setState({ sending: false, error: "", sent: true });
      onDone?.();
    } catch {
      setState({ sending: false, error: "No connection. Please try again.", sent: false });
    }
  }

  if (state.sent) {
    return (
      <div role="status" className="rounded-2xl bg-shell-deep p-6 text-stone-700">
        <p className="font-serif text-2xl text-forest-900">Thank you!</p>
        <p className="mt-2 text-sm leading-relaxed">
          Your review has reached us. It will show on the website once we have read it.
        </p>
      </div>
    );
  }

  const shown = hover || rating;

  return (
    <form onSubmit={send} className="space-y-5" noValidate>
      <fieldset>
        <legend className="text-sm font-medium text-stone-800">Your stars</legend>
        <div className="mt-2 flex items-center gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              aria-pressed={rating === n}
              className="rounded-md p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-700"
            >
              <Star
                size={28}
                aria-hidden="true"
                className={n <= shown ? "fill-amber-400 text-amber-400" : "text-stone-300"}
              />
            </button>
          ))}
          <span className="ml-2 text-sm text-stone-600">{LABELS[shown]}</span>
        </div>
      </fieldset>

      <label className="block">
        <span className="block text-sm font-medium text-stone-800">Your review</span>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={4}
          maxLength={1000}
          required
          placeholder="How did it look? Who was it for?"
          className="mt-2 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-800 placeholder:text-stone-500 focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/20"
        />
      </label>

      <label className="block">
        <span className="block text-sm font-medium text-stone-800">First name</span>
        <input
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          maxLength={40}
          required
          autoComplete="given-name"
          className="mt-2 w-full max-w-xs rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-800 focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/20"
        />
        <span className="mt-1 block text-xs text-stone-600">Only your first name is shown.</span>
      </label>

      {/* Hidden from people; bots fill it in */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      {state.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={state.sending}
        className="inline-flex min-h-11 items-center rounded-full bg-forest-800 px-7 text-sm font-medium text-shell transition-colors hover:bg-forest-900 disabled:opacity-60"
      >
        {state.sending ? "Sending..." : "Send review"}
      </button>
    </form>
  );
}
