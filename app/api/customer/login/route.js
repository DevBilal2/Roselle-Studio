import { NextResponse } from "next/server";
import {
  buildAuthorizationUrl,
  createLoginAttempt,
  customerAccountsEnabled,
  safeReturnPath,
  setAttemptCookies,
  siteOrigin,
} from "../../../lib/customerAccount";

export const dynamic = "force-dynamic";

/**
 * GET /api/customer/login?return_to=/checkout
 * Sends the visitor to Shopify's sign-in page. Shopify emails them a one-time
 * code and then sends them back to /api/customer/callback.
 */
export async function GET(request) {
  const origin = siteOrigin(request);

  if (!customerAccountsEnabled()) {
    // The Client ID is missing from the site's settings, so say so on /login.
    return NextResponse.redirect(`${origin}/login?error=unavailable`);
  }

  try {
    const attempt = createLoginAttempt();
    const target = await buildAuthorizationUrl(
      attempt,
      `${origin}/api/customer/callback`
    );
    const returnTo = safeReturnPath(
      new URL(request.url).searchParams.get("return_to")
    );

    const response = NextResponse.redirect(target);
    setAttemptCookies(response, attempt, returnTo);
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch (error) {
    console.error("Customer sign-in could not start:", error);
    return NextResponse.redirect(`${origin}/login?error=unavailable`);
  }
}
