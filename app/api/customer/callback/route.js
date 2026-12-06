import { NextResponse } from "next/server";
import {
  clearAttemptCookies,
  customerAccountsEnabled,
  exchangeCode,
  readAttemptCookies,
  readIdToken,
  sameValue,
  setSessionCookies,
  siteOrigin,
} from "../../../lib/customerAccount";

export const dynamic = "force-dynamic";

/**
 * GET /api/customer/callback?code=...&state=...
 * Where Shopify sends the customer after they sign in. Checks the visit really
 * started in this browser, swaps Shopify's code for tokens, and stores them in
 * cookies the page's scripts can't read.
 */
export async function GET(request) {
  const origin = siteOrigin(request);
  const params = new URL(request.url).searchParams;

  const fail = (reason) => {
    const response = NextResponse.redirect(`${origin}/login?error=${reason}`);
    clearAttemptCookies(response);
    response.headers.set("Cache-Control", "no-store");
    return response;
  };

  if (!customerAccountsEnabled()) {
    return NextResponse.redirect(`${origin}/login`);
  }

  if (params.get("error")) {
    return fail(params.get("error") === "access_denied" ? "cancelled" : "failed");
  }

  const code = params.get("code");
  const state = params.get("state");
  const attempt = readAttemptCookies(request);

  // No matching visit in this browser: the sign-in took too long, or the link
  // was opened somewhere else.
  if (!code || !attempt.verifier || !sameValue(state, attempt.state)) {
    return fail("expired");
  }

  try {
    const session = await exchangeCode({
      code,
      verifier: attempt.verifier,
      redirectUri: `${origin}/api/customer/callback`,
    });

    const claims = readIdToken(session.idToken);
    if (!claims || !sameValue(claims.nonce, attempt.nonce)) {
      return fail("failed");
    }

    // The sign-in page finishes the job in the browser and moves on.
    const target = attempt.returnTo
      ? `${origin}/login?redirect=${encodeURIComponent(attempt.returnTo)}`
      : `${origin}/Account`;

    const response = NextResponse.redirect(target);
    setSessionCookies(response, session);
    clearAttemptCookies(response);
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch (error) {
    console.error("Customer sign-in could not finish:", error);
    return fail("failed");
  }
}
