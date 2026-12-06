import { NextResponse } from "next/server";
import {
  buildLogoutUrl,
  clearSessionCookies,
  customerAccountsEnabled,
  readSessionCookies,
  siteOrigin,
} from "../../../lib/customerAccount";

export const dynamic = "force-dynamic";

/**
 * GET /api/customer/logout
 * Signs the customer out here and at Shopify, then returns to the sign-in page.
 */
export async function GET(request) {
  const origin = siteOrigin(request);
  const returnUrl = `${origin}/login`;
  let target = returnUrl;

  const stored = readSessionCookies(request);
  if (customerAccountsEnabled() && stored?.idToken) {
    try {
      target = await buildLogoutUrl(stored.idToken, returnUrl);
    } catch (error) {
      // Shopify couldn't be reached: still sign out on this site.
      console.error("Shopify sign-out address unavailable:", error);
    }
  }

  const response = NextResponse.redirect(target);
  clearSessionCookies(response);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
