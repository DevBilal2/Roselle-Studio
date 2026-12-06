import { NextResponse } from "next/server";
import {
  clearSessionCookies,
  customerAccountsEnabled,
  getCustomerId,
  getSession,
  isSignedOutError,
  loadAccount,
  refreshSession,
  setEmailMarketing,
  setSessionCookies,
  siteOrigin,
  updateCustomerName,
} from "../../../lib/customerAccount";
import { closeCustomerAccount } from "../../../lib/shopify";

export const dynamic = "force-dynamic";

function json(body, status = 200) {
  const response = NextResponse.json(body, { status });
  response.headers.set("Cache-Control", "no-store");
  return response;
}

function signedOut() {
  const response = json({ signedIn: false }, 401);
  clearSessionCookies(response);
  return response;
}

/**
 * Runs `work` with the customer's access token. If Shopify rejects the token,
 * renews it once and tries again. Saves renewed tokens on the response.
 */
async function withCustomer(request, work) {
  if (!customerAccountsEnabled()) return json({ signedIn: false }, 404);

  try {
    const current = await getSession(request);
    if (!current) return signedOut();

    let { session, refreshed } = current;
    let body;
    try {
      body = await work(session);
    } catch (error) {
      if (error.status !== 401 || refreshed || !session.refreshToken) {
        throw error;
      }
      session = await refreshSession(session);
      refreshed = true;
      body = await work(session);
    }

    const response = json(body);
    if (body?.signedIn === false) {
      // The account was just deleted: end the session here too.
      clearSessionCookies(response);
    } else if (refreshed) {
      setSessionCookies(response, session);
    }
    return response;
  } catch (error) {
    if (isSignedOutError(error)) return signedOut();
    if (error.status === 422) return json({ error: error.message }, 400);
    console.error("Customer account request failed:", error);
    return json({ error: "unavailable" }, 502);
  }
}

/** GET /api/customer/account: the signed-in customer's profile and orders. */
export async function GET(request) {
  return withCustomer(request, async (session) => ({
    signedIn: true,
    ...(await loadAccount(session.accessToken, session.idToken)),
  }));
}

function cleanName(value) {
  return typeof value === "string" ? value.trim().slice(0, 100) : "";
}

/**
 * POST /api/customer/account
 *   { firstName, lastName }: saves the customer's name.
 *   { emailMarketing: true | false }: turns emails about new arrivals and
 *   offers on or off.
 */
export async function POST(request) {
  // Only this site's own pages may change a customer's details.
  const origin = request.headers.get("origin");
  if (origin && origin !== siteOrigin(request)) {
    return json({ error: "forbidden" }, 403);
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return json({ error: "Please send a first and last name." }, 400);
  }

  if (typeof body.emailMarketing === "boolean") {
    return withCustomer(request, async (session) => ({
      signedIn: true,
      emailMarketing: await setEmailMarketing(
        session.accessToken,
        body.emailMarketing
      ),
    }));
  }

  const name = {
    firstName: cleanName(body.firstName),
    lastName: cleanName(body.lastName),
  };

  return withCustomer(request, async (session) => ({
    signedIn: true,
    customer: await updateCustomerName(session.accessToken, name),
  }));
}

/**
 * DELETE /api/customer/account { confirm: "delete" }: closes the signed-in
 * customer's own account. Answers with outcome "deleted" (gone now) or
 * "requested" (they have orders, so their details are removed later).
 */
export async function DELETE(request) {
  // Only this site's own pages may ask for this.
  const origin = request.headers.get("origin");
  if (origin && origin !== siteOrigin(request)) {
    return json({ error: "forbidden" }, 403);
  }

  const body = await request.json().catch(() => null);
  if (body?.confirm !== "delete") {
    return json({ error: "Please confirm that you want to delete your account." }, 400);
  }

  return withCustomer(request, async (session) => {
    // Shopify says who is signed in; the page never names the customer.
    const customerId = await getCustomerId(session.accessToken);
    const outcome = await closeCustomerAccount(customerId);
    return outcome === "deleted"
      ? { signedIn: false, outcome: "deleted" }
      : { signedIn: true, outcome: "requested" };
  });
}
