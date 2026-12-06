// app/lib/auth.js
// What the browser remembers about the signed-in customer.
//
// Customers sign in on Shopify's page with a one-time code sent to their email
// (see app/lib/customerAccount.js). The real sign-in lives in cookies the page
// can't read; what is kept here only tells the menu, checkout and blog
// comments who is signed in.

/** Pages listen for this to redraw when someone signs in or out. */
export const AUTH_CHANGE_EVENT = "roselle-auth-change";

// Says "signed in" to the pages that check localStorage. Anything else left in
// its place (such as a token from the older password sign-in) doesn't count.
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

/** The signed-in customer this browser remembers, or false. */
export function checkAuthStatus() {
  if (typeof window === "undefined") return false;

  const isLoggedIn = localStorage.getItem("bloomcraft_logged_in");
  const userData = localStorage.getItem("bloomcraft_user");
  const token = localStorage.getItem("bloomcraft_token");

  if (!isLoggedIn || !userData || token !== SESSION_MARKER) {
    return false;
  }

  try {
    return JSON.parse(userData);
  } catch {
    return false;
  }
}

/** Where the "sign in" button goes. */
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

/** Signs out here and at Shopify, then lands on /login. */
export function logout() {
  clearStoredCustomer();
  window.location.href = "/api/customer/logout";
}
