// app/api/reviews/route.js
// GET  /api/reviews?product=<product id>          approved reviews for a product
// GET  /api/reviews?product=<product id>&mine=1   can the signed-in customer review it?
// POST /api/reviews                                send a review (saved as a Draft)
//   with { order, code } from a private link, or as a signed-in buyer.
import { NextResponse } from "next/server";
import {
  customerAccountsEnabled,
  getCustomerId,
  getSession,
  isSignedOutError,
  refreshSession,
  setSessionCookies,
  siteOrigin,
} from "../../lib/customerAccount";
import {
  checkReviewLink,
  cleanReviewInput,
  fetchApprovedReviews,
  findOrderToReview,
  saveReview,
} from "../../lib/reviews";

export const dynamic = "force-dynamic";

const PRODUCT_ID = /^gid:\/\/shopify\/Product\/\d{1,20}$/;

function json(body, status = 200, cache = "no-store") {
  const response = NextResponse.json(body, { status });
  response.headers.set("Cache-Control", cache);
  return response;
}

// A light brake on repeated sends from one address. Each server copy keeps
// its own count, so this slows bots down rather than stopping them outright.
const recentSends = new Map();
const SEND_LIMIT = 5;
const SEND_WINDOW_MS = 10 * 60 * 1000;
function tooManySends(request) {
  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const now = Date.now();
  const times = (recentSends.get(ip) || []).filter((t) => now - t < SEND_WINDOW_MS);
  times.push(now);
  recentSends.set(ip, times);
  if (recentSends.size > 5000) recentSends.clear();
  return times.length > SEND_LIMIT;
}

/** The signed-in customer's id, renewing the sign-in once if Shopify asks. */
async function signedInCustomer(request) {
  if (!customerAccountsEnabled()) return null;
  const current = await getSession(request);
  if (!current) return null;
  let { session, refreshed } = current;
  try {
    return { id: await getCustomerId(session.accessToken), session, refreshed };
  } catch (error) {
    if (error.status !== 401 || refreshed || !session.refreshToken) throw error;
    session = await refreshSession(session);
    return { id: await getCustomerId(session.accessToken), session, refreshed: true };
  }
}

function withSession(response, customer) {
  if (customer?.refreshed) setSessionCookies(response, customer.session);
  return response;
}

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const productId = params.get("product") || "";
  if (!PRODUCT_ID.test(productId)) return json({ error: "Unknown product." }, 400);

  if (params.get("mine") !== "1") {
    try {
      const reviews = await fetchApprovedReviews(productId);
      return json({ reviews }, 200, "public, s-maxage=60, stale-while-revalidate=300");
    } catch (error) {
      console.error("Reviews could not be loaded:", error);
      return json({ reviews: [] }, 200, "no-store");
    }
  }

  try {
    const customer = await signedInCustomer(request);
    if (!customer) return json({ signedIn: false });
    const found = await findOrderToReview(customer.id, productId);
    return withSession(
      json({ signedIn: true, canReview: Boolean(found.order), reason: found.reason || null }),
      customer
    );
  } catch (error) {
    if (isSignedOutError(error)) return json({ signedIn: false });
    console.error("Review check failed:", error);
    return json({ error: "unavailable" }, 502);
  }
}

export async function POST(request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== siteOrigin(request)) return json({ error: "forbidden" }, 403);

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return json({ error: "Please fill in the form." }, 400);

  // A hidden box people never see; bots fill it in
  if (body.website) return json({ ok: true });
  if (tooManySends(request)) {
    return json({ error: "Too many reviews sent just now. Please try again later." }, 429);
  }

  const cleaned = cleanReviewInput(body);
  if (cleaned.error) return json({ error: cleaned.error }, 400);

  try {
    // 1. A private link from the shop
    if (body.order || body.code) {
      const link = await checkReviewLink(body.order, body.code);
      if (!link.ok) {
        const messages = {
          used: "This product has already been reviewed with this link. Thank you!",
          expired: "This review link has run out. Please ask us for a new one on WhatsApp.",
          missing: "This review link doesn't work. Please check it, or ask us on WhatsApp.",
        };
        return json({ error: messages[link.reason] || messages.missing }, 400);
      }
      await saveReview({ order: link.order, productId: link.product.id, review: cleaned.review });
      return json({ ok: true });
    }

    // 2. A signed-in customer who bought the product
    const productId = body.product || "";
    if (!PRODUCT_ID.test(productId)) return json({ error: "Unknown product." }, 400);
    const customer = await signedInCustomer(request);
    if (!customer) return json({ error: "Please sign in first.", signedIn: false }, 401);
    const found = await findOrderToReview(customer.id, productId);
    if (!found.order) {
      const error =
        found.reason === "reviewed"
          ? "You've already reviewed this. Thank you!"
          : "Only customers who bought this can review it.";
      return withSession(json({ error }, 403), customer);
    }
    await saveReview({ order: found.order, productId, review: cleaned.review });
    return withSession(json({ ok: true }), customer);
  } catch (error) {
    if (isSignedOutError(error)) return json({ error: "Please sign in first.", signedIn: false }, 401);
    console.error("Review could not be saved:", error);
    return json({ error: "Sorry, your review couldn't be sent. Please try again." }, 502);
  }
}
