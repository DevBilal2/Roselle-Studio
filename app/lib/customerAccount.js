// app/lib/customerAccount.js
// Server-only helpers for Shopify's newer customer accounts (Customer Account API).
//
// How sign-in works:
// 1. The site sends the customer to Shopify's own sign-in page.
// 2. Shopify emails them a one-time code. The site never sees a password.
// 3. Shopify sends them back to /api/customer/callback with a short-lived code,
//    which is swapped for tokens.
// 4. The tokens are kept in cookies that scripts in the browser can't read, and
//    are only sent to the /api/customer routes.
//
// This is the site's only sign-in. It needs
// NEXT_PUBLIC_SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID (Shopify admin > Headless >
// Customer Account API > Client ID). Without it nobody can sign in and /login
// says sign-in isn't available. The client is a "public" one, so there is no
// secret to store.
import { createHash, randomBytes, timingSafeEqual } from "crypto";
import { SHOPIFY_API_VERSION } from "./storeConfig";

const STORE_DOMAIN = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
const CLIENT_ID = process.env.NEXT_PUBLIC_SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID;

// Shopify answers 403 to server requests that don't say who they are.
const USER_AGENT = "RoselleStudioSite/1.0";
const SCOPES = "openid email customer-account-api:full";

const COOKIE_PATH = "/api/customer";
const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const ATTEMPT_MAX_AGE = 60 * 10; // 10 minutes to finish signing in
const DISCOVERY_TTL_MS = 60 * 60 * 1000;

const COOKIES = {
  accessToken: "rs_customer_at",
  refreshToken: "rs_customer_rt",
  idToken: "rs_customer_id",
  expiresAt: "rs_customer_exp",
  state: "rs_signin_state",
  nonce: "rs_signin_nonce",
  verifier: "rs_signin_verifier",
  returnTo: "rs_signin_return",
};

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: COOKIE_PATH,
};

export function customerAccountsEnabled() {
  return Boolean(STORE_DOMAIN && CLIENT_ID);
}

/** The address the visitor used to reach the site, e.g. https://www.rosellestudio.pk */
export function siteOrigin(request) {
  const host = (
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    ""
  )
    .split(",")[0]
    .trim();
  if (!host) return new URL(request.url).origin;
  const proto =
    (request.headers.get("x-forwarded-proto") || "").split(",")[0].trim() ||
    (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/** Only allow sending people back to a page on this site. */
export function safeReturnPath(value) {
  if (typeof value !== "string") return "";
  if (!value.startsWith("/") || value.startsWith("//")) return "";
  if (value.includes("\\") || value.startsWith("/api/")) return "";
  return value.slice(0, 200);
}

// ---------------------------------------------------------------------------
// Shopify's addresses for this store (looked up, then remembered for an hour)
// ---------------------------------------------------------------------------

let discoveryCache = null; // { endpoints, fetchedAt }

async function fetchDiscovery(path) {
  const response = await fetch(`https://${STORE_DOMAIN}${path}`, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Shopify discovery failed (${response.status})`);
  }
  return response.json();
}

export async function getEndpoints() {
  if (
    discoveryCache &&
    Date.now() - discoveryCache.fetchedAt < DISCOVERY_TTL_MS
  ) {
    return discoveryCache.endpoints;
  }

  const [openid, api] = await Promise.all([
    fetchDiscovery("/.well-known/openid-configuration"),
    fetchDiscovery("/.well-known/customer-account-api"),
  ]);

  const endpoints = {
    authorization: openid.authorization_endpoint,
    token: openid.token_endpoint,
    logout: openid.end_session_endpoint,
    // Keep to the API version the rest of the site uses.
    graphql: String(api.graphql_api || "").replace(
      /\/api\/[^/]+\/graphql$/,
      `/api/${SHOPIFY_API_VERSION}/graphql`
    ),
  };

  if (!endpoints.authorization || !endpoints.token || !endpoints.graphql) {
    throw new Error("Shopify discovery returned no sign-in addresses");
  }

  discoveryCache = { endpoints, fetchedAt: Date.now() };
  return endpoints;
}

// ---------------------------------------------------------------------------
// Starting and finishing a sign-in
// ---------------------------------------------------------------------------

/** One-off values that tie the trip to Shopify back to this browser. */
export function createLoginAttempt() {
  const verifier = randomBytes(32).toString("base64url");
  return {
    state: randomBytes(24).toString("base64url"),
    nonce: randomBytes(24).toString("base64url"),
    verifier,
    challenge: createHash("sha256").update(verifier).digest("base64url"),
  };
}

export async function buildAuthorizationUrl(attempt, redirectUri) {
  const { authorization } = await getEndpoints();
  const url = new URL(authorization);
  url.searchParams.set("scope", SCOPES);
  url.searchParams.set("client_id", CLIENT_ID);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("state", attempt.state);
  url.searchParams.set("nonce", attempt.nonce);
  url.searchParams.set("code_challenge", attempt.challenge);
  url.searchParams.set("code_challenge_method", "S256");
  return url.toString();
}

export function setAttemptCookies(response, attempt, returnTo) {
  const options = { ...cookieOptions, maxAge: ATTEMPT_MAX_AGE };
  response.cookies.set(COOKIES.state, attempt.state, options);
  response.cookies.set(COOKIES.nonce, attempt.nonce, options);
  response.cookies.set(COOKIES.verifier, attempt.verifier, options);
  response.cookies.set(COOKIES.returnTo, returnTo || "", options);
}

export function readAttemptCookies(request) {
  return {
    state: request.cookies.get(COOKIES.state)?.value || "",
    nonce: request.cookies.get(COOKIES.nonce)?.value || "",
    verifier: request.cookies.get(COOKIES.verifier)?.value || "",
    returnTo: safeReturnPath(request.cookies.get(COOKIES.returnTo)?.value),
  };
}

export function clearAttemptCookies(response) {
  const options = { ...cookieOptions, maxAge: 0 };
  for (const name of [
    COOKIES.state,
    COOKIES.nonce,
    COOKIES.verifier,
    COOKIES.returnTo,
  ]) {
    response.cookies.set(name, "", options);
  }
}

/** Compare two values without leaking how much of them matched. */
export function sameValue(a, b) {
  if (!a || !b) return false;
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && timingSafeEqual(left, right);
}

/** Reads the details inside Shopify's ID token. It comes straight from Shopify
 *  over HTTPS, so it is read here without a second signature check. */
export function readIdToken(idToken) {
  try {
    const payload = String(idToken).split(".")[1];
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Tokens
// ---------------------------------------------------------------------------

async function tokenRequest(params) {
  const { token } = await getEndpoints();
  const response = await fetch(token, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
      "User-Agent": USER_AGENT,
    },
    body: new URLSearchParams({ client_id: CLIENT_ID, ...params }).toString(),
    cache: "no-store",
  });

  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.access_token) {
    const error = new Error(
      data?.error_description ||
        data?.error ||
        `Shopify token request failed (${response.status})`
    );
    error.status = response.status;
    throw error;
  }
  return data;
}

function toSession(data, previous = {}) {
  const seconds = Math.max(60, Number(data.expires_in) || 3600);
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token || previous.refreshToken || "",
    idToken: data.id_token || previous.idToken || "",
    expiresAt: Date.now() + seconds * 1000,
  };
}

export async function exchangeCode({ code, verifier, redirectUri }) {
  const data = await tokenRequest({
    grant_type: "authorization_code",
    redirect_uri: redirectUri,
    code,
    code_verifier: verifier,
  });
  return toSession(data);
}

export async function refreshSession(session) {
  const data = await tokenRequest({
    grant_type: "refresh_token",
    refresh_token: session.refreshToken,
  });
  return toSession(data, session);
}

export function setSessionCookies(response, session) {
  const options = { ...cookieOptions, maxAge: SESSION_MAX_AGE };
  response.cookies.set(COOKIES.accessToken, session.accessToken, options);
  response.cookies.set(COOKIES.refreshToken, session.refreshToken, options);
  response.cookies.set(COOKIES.idToken, session.idToken, options);
  response.cookies.set(COOKIES.expiresAt, String(session.expiresAt), options);
}

export function clearSessionCookies(response) {
  const options = { ...cookieOptions, maxAge: 0 };
  for (const name of [
    COOKIES.accessToken,
    COOKIES.refreshToken,
    COOKIES.idToken,
    COOKIES.expiresAt,
  ]) {
    response.cookies.set(name, "", options);
  }
}

export function readSessionCookies(request) {
  const accessToken = request.cookies.get(COOKIES.accessToken)?.value || "";
  const refreshToken = request.cookies.get(COOKIES.refreshToken)?.value || "";
  if (!accessToken && !refreshToken) return null;
  return {
    accessToken,
    refreshToken,
    idToken: request.cookies.get(COOKIES.idToken)?.value || "",
    expiresAt: Number(request.cookies.get(COOKIES.expiresAt)?.value) || 0,
  };
}

/** Shopify said these tokens are no longer good (as opposed to being down). */
export function isSignedOutError(error) {
  return error?.status === 400 || error?.status === 401;
}

/**
 * The signed-in customer's session, renewed if it is about to run out.
 * Returns null when nobody is signed in. `refreshed` tells the caller to save
 * the new tokens with setSessionCookies().
 */
export async function getSession(request) {
  const stored = readSessionCookies(request);
  if (!stored) return null;

  if (stored.accessToken && stored.expiresAt - Date.now() > 60 * 1000) {
    return { session: stored, refreshed: false };
  }
  if (!stored.refreshToken) return null;

  try {
    return { session: await refreshSession(stored), refreshed: true };
  } catch (error) {
    if (isSignedOutError(error)) return null;
    throw error;
  }
}

export async function buildLogoutUrl(idToken, returnUrl) {
  const { logout } = await getEndpoints();
  if (!logout || !idToken) return returnUrl;
  const url = new URL(logout);
  url.searchParams.set("id_token_hint", idToken);
  url.searchParams.set("post_logout_redirect_uri", returnUrl);
  return url.toString();
}

// ---------------------------------------------------------------------------
// The customer's own data
// ---------------------------------------------------------------------------

async function customerAccountQuery(accessToken, query, variables) {
  const { graphql } = await getEndpoints();
  const response = await fetch(graphql, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: accessToken,
      "User-Agent": USER_AGENT,
    },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });

  if (response.status === 401) {
    const error = new Error("The sign-in has expired");
    error.status = 401;
    throw error;
  }

  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    const error = new Error(`Shopify answered ${response.status}`);
    error.status = 502;
    throw error;
  }
  if (result.errors?.length) {
    const error = new Error(result.errors[0].message || "Shopify query failed");
    error.status = 502;
    throw error;
  }
  return result.data;
}

const CUSTOMER_QUERY = `
  query RoselleCustomer {
    customer {
      id
      firstName
      lastName
      emailAddress { emailAddress }
      phoneNumber { phoneNumber }
    }
  }
`;

const ORDER_FIELDS = `
  orders(first: 20, reverse: true) {
    nodes {
      id
      name
      processedAt
      financialStatus
      fulfillmentStatus
      totalPrice { amount currencyCode }
      lineItems(first: 20) {
        nodes { name quantity }
      }
    }
  }
`;

const DETAILS_QUERY = `
  query RoselleCustomerDetails {
    customer {
      creationDate
      emailAddress { marketingState }
      ${ORDER_FIELDS}
    }
  }
`;

const MARKETING_QUERY = `
  query RoselleCustomerMarketing {
    customer {
      emailAddress { marketingState }
    }
  }
`;

/** true = gets marketing emails, false = doesn't, null = Shopify didn't say. */
function marketingOn(state) {
  if (!state) return null;
  // PENDING: they said yes and Shopify is waiting for them to confirm by email.
  return state === "SUBSCRIBED" || state === "PENDING";
}

const ORDERS_QUERY = `
  query RoselleCustomerOrders {
    customer {
      ${ORDER_FIELDS}
    }
  }
`;

const UPDATE_MUTATION = `
  mutation RoselleCustomerUpdate($input: CustomerUpdateInput!) {
    customerUpdate(input: $input) {
      customer { id firstName lastName }
      userErrors { field message }
    }
  }
`;

/** The shape the account page draws its order list from. */
function toOrderEdge(order) {
  return {
    node: {
      id: order.id,
      orderNumber: String(order.name || "").replace(/^#/, ""),
      processedAt: order.processedAt,
      financialStatus: order.financialStatus,
      fulfillmentStatus: order.fulfillmentStatus,
      totalPrice: order.totalPrice,
      lineItems: {
        edges: (order.lineItems?.nodes || []).map((item) => ({
          node: { title: item.name, quantity: item.quantity },
        })),
      },
    },
  };
}

/** The customer's profile and recent orders. */
export async function loadAccount(accessToken, idToken) {
  const data = await customerAccountQuery(accessToken, CUSTOMER_QUERY);
  const customer = data?.customer;
  if (!customer) {
    const error = new Error("Shopify returned no customer");
    error.status = 502;
    throw error;
  }

  // The orders and the join date are extras: if Shopify refuses them, the
  // customer can still sign in and see their profile.
  let details = null;
  let ordersLoaded = true;
  try {
    details = (await customerAccountQuery(accessToken, DETAILS_QUERY))?.customer;
  } catch (error) {
    if (error.status === 401) throw error;
    try {
      details = (await customerAccountQuery(accessToken, ORDERS_QUERY))?.customer;
    } catch (secondError) {
      if (secondError.status === 401) throw secondError;
      ordersLoaded = false;
    }
  }

  return {
    customer: {
      id: customer.id,
      firstName: customer.firstName || "",
      lastName: customer.lastName || "",
      email:
        customer.emailAddress?.emailAddress || readIdToken(idToken)?.email || "",
      phone: customer.phoneNumber?.phoneNumber || "",
      createdAt: details?.creationDate || null,
    },
    orders: (details?.orders?.nodes || []).map(toOrderEdge),
    ordersLoaded,
    emailMarketing: marketingOn(details?.emailAddress?.marketingState),
  };
}

/**
 * Turns emails about new arrivals and offers on or off for the customer.
 * Returns the setting Shopify now holds (true or false).
 */
export async function setEmailMarketing(accessToken, subscribe) {
  const field = subscribe
    ? "customerEmailMarketingSubscribe"
    : "customerEmailMarketingUnsubscribe";
  const data = await customerAccountQuery(
    accessToken,
    `mutation RoselleCustomerMarketingChange {
      ${field} {
        emailAddress { marketingState }
        userErrors { field message }
      }
    }`
  );
  const payload = data?.[field];

  let state = payload?.emailAddress?.marketingState;
  if (!state) {
    // Shopify answers with an error when nothing needed changing ("already
    // subscribed"), so read what the setting is now.
    const current = await customerAccountQuery(accessToken, MARKETING_QUERY);
    state = current?.customer?.emailAddress?.marketingState;
  }

  const saved = marketingOn(state);
  if (saved !== subscribe) {
    const error = new Error(
      (payload?.userErrors || []).map((e) => e.message).join(", ") ||
        "Shopify did not save the choice"
    );
    error.status = 422;
    throw error;
  }
  return saved;
}

/** The signed-in customer's Shopify ID, asked from Shopify with their own token. */
export async function getCustomerId(accessToken) {
  const data = await customerAccountQuery(
    accessToken,
    `query RoselleCustomerId { customer { id } }`
  );
  const id = data?.customer?.id;
  if (!id) {
    const error = new Error("Shopify returned no customer");
    error.status = 502;
    throw error;
  }
  return id;
}

/** Saves the customer's name. Shopify's API only lets names be changed here. */
export async function updateCustomerName(accessToken, { firstName, lastName }) {
  const data = await customerAccountQuery(accessToken, UPDATE_MUTATION, {
    input: { firstName, lastName },
  });
  const payload = data?.customerUpdate;
  const userErrors = payload?.userErrors || [];
  if (userErrors.length > 0) {
    const error = new Error(userErrors.map((e) => e.message).join(", "));
    error.status = 422;
    throw error;
  }
  return {
    firstName: payload?.customer?.firstName || "",
    lastName: payload?.customer?.lastName || "",
  };
}
