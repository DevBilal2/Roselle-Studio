// app/lib/auth.js
// What the browser remembers about the signed-in customer.

/**
 * True when customers sign in on Shopify's page with a one-time code sent to
 * their email (Shopify's newer customer accounts) instead of a password kept
 * by this site. Switched on by NEXT_PUBLIC_SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID.
 */
export const USES_SHOPIFY_SIGN_IN = Boolean(
  process.env.NEXT_PUBLIC_SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID
);

/** Pages listen for this to redraw when someone signs in or out. */
export const AUTH_CHANGE_EVENT = "roselle-auth-change";

// With Shopify sign-in the real tokens live in cookies the page can't read.
// This marker only says "signed in" to the pages that check localStorage.
const SESSION_MARKER = "shopify-session";

function announceChange() {
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

function clearStoredCustomer() {
  localStorage.removeItem("bloomcraft_user");
  localStorage.removeItem("bloomcraft_logged_in");
  localStorage.removeItem("bloomcraft_token");
  localStorage.removeItem("bloomcraft_remember");
}

export function checkAuthStatus() {
  if (typeof window === "undefined") return false;

  const isLoggedIn = localStorage.getItem("bloomcraft_logged_in");
  const userData = localStorage.getItem("bloomcraft_user");
  const token = localStorage.getItem("bloomcraft_token");

  if (!isLoggedIn || !userData || !token) {
    return false;
  }

  // A sign-in left over from the other sign-in method doesn't count.
  if (USES_SHOPIFY_SIGN_IN !== (token === SESSION_MARKER)) {
    return false;
  }

  try {
    const user = JSON.parse(userData);
    // Optional: Check if token is expired
    if (user.tokenExpires && new Date(user.tokenExpires) < new Date()) {
      logout();
      return false;
    }
    return user;
  } catch {
    return false;
  }
}

/** Where the "sign in" button goes when Shopify sign-in is on. */
export function shopifySignInUrl(returnTo) {
  return returnTo
    ? `/api/customer/login?return_to=${encodeURIComponent(returnTo)}`
    : "/api/customer/login";
}

/**
 * Remembers the customer Shopify says is signed in, so the menu, checkout and
 * blog comments know who they are. Returns the saved customer.
 */
export function saveSignedInCustomer(customer) {
  let previous = {};
  try {
    previous = JSON.parse(localStorage.getItem("bloomcraft_user") || "{}") || {};
  } catch {
    previous = {};
  }

  // Keep the delivery details checkout saved, but only for the same person.
  const kept =
    previous.email && previous.email === customer.email
      ? {
          address: previous.address,
          city: previous.city,
          province: previous.province,
          zipCode: previous.zipCode,
          countryCode: previous.countryCode,
        }
      : {};

  const user = {
    ...kept,
    id: customer.id,
    shopifyId: customer.id,
    firstName: customer.firstName || "",
    lastName: customer.lastName || "",
    email: customer.email || "",
    phone: customer.phone || "",
    createdAt: customer.createdAt || null,
  };

  localStorage.setItem("bloomcraft_user", JSON.stringify(user));
  localStorage.setItem("bloomcraft_logged_in", "true");
  localStorage.setItem("bloomcraft_token", SESSION_MARKER);
  announceChange();
  return user;
}

/** Forgets the customer in this browser without leaving the page. */
export function forgetSignedInCustomer() {
  clearStoredCustomer();
  announceChange();
}

export function logout() {
  clearStoredCustomer();
  // With Shopify sign-in, also end the session at Shopify.
  window.location.href = USES_SHOPIFY_SIGN_IN
    ? "/api/customer/logout"
    : "/register";
}
