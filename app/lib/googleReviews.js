// Reviews from the shop's Google listing, read live from Google (Places API).
//
// Needs one setting in Vercel, made by the owner:
//   GOOGLE_PLACES_API_KEY  a Google Cloud key with "Places API (New)" turned on
// and, optionally, GOOGLE_PLACE_ID (the listing's place id). Without the place
// id, the shop's listing is found once by name and matched to GOOGLE_MAPS_URL.
//
// Google is asked at most once a day per build server, so this stays inside
// Google's free monthly use. Without the key, nothing is shown.
import { GOOGLE_MAPS_URL } from "./storeConfig";

const API = "https://places.googleapis.com/v1";
const DAY = 60 * 60 * 24;

function cidOf(url) {
  const m = String(url || "").match(/[?&]cid=(\d+)/);
  return m ? m[1] : null;
}

async function findPlaceId(key) {
  const res = await fetch(`${API}/places:searchText`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": "places.id,places.googleMapsUri",
    },
    body: JSON.stringify({ textQuery: "Rosélle Studio Lahore", languageCode: "en" }),
    next: { revalidate: DAY },
  });
  if (!res.ok) return null;
  const data = await res.json();
  const cid = cidOf(GOOGLE_MAPS_URL);
  // Only our own listing: never fall back to some other place's reviews
  const match = (data.places || []).find((p) => cid && cidOf(p.googleMapsUri) === cid);
  return match?.id || null;
}

/** { rating, total, mapsUrl, reviews: [{ name, profileUrl, rating, text, when }] } or null */
export async function fetchGoogleReviews() {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) return null;
  try {
    const placeId = process.env.GOOGLE_PLACE_ID || (await findPlaceId(key));
    if (!placeId) return null;
    const res = await fetch(`${API}/places/${encodeURIComponent(placeId)}?languageCode=en`, {
      headers: {
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "rating,userRatingCount,reviews,googleMapsUri",
      },
      next: { revalidate: DAY },
    });
    if (!res.ok) {
      console.error("Google reviews:", res.status);
      return null;
    }
    const place = await res.json();
    const reviews = (place.reviews || [])
      .map((r) => ({
        name: r.authorAttribution?.displayName || "Google user",
        profileUrl: r.authorAttribution?.uri || null,
        rating: Number(r.rating) || 0,
        text: (r.originalText?.text || r.text?.text || "").trim(),
        when: r.relativePublishTimeDescription || "",
      }))
      .filter((r) => r.text);
    if (reviews.length === 0) return null;
    return {
      rating: Number(place.rating) || null,
      total: Number(place.userRatingCount) || null,
      mapsUrl: place.googleMapsUri || GOOGLE_MAPS_URL,
      reviews,
    };
  } catch (error) {
    console.error("Google reviews:", error);
    return null;
  }
}
