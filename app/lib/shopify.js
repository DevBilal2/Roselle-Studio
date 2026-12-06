// app/lib/shopify.js
// Shopify Storefront and Admin API helpers.
import { SHOPIFY_API_VERSION, DELIVERY_FEE, BLOG_HANDLE } from "./storeConfig";

// 1. Define these ONCE at the top of the file
const SHOPIFY_STORE_DOMAIN = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
const SHOPIFY_STOREFRONT_TOKEN = process.env.NEXT_PUBLIC_STOREFRONT_API_TOKEN;

// Admin API (server only). Two ways to connect:
// - A Dev Dashboard app: SHOPIFY_ADMIN_CLIENT_ID + SHOPIFY_ADMIN_CLIENT_SECRET.
//   Shopify swaps these for an access token that lasts 24 hours.
// - An older admin-created custom app: a fixed SHOPIFY_ADMIN_API_TOKEN (shpat_...).
// When the client ID and secret are set, they are used instead of the fixed token.
const SHOPIFY_ADMIN_CLIENT_ID = process.env.SHOPIFY_ADMIN_CLIENT_ID;
const SHOPIFY_ADMIN_CLIENT_SECRET = process.env.SHOPIFY_ADMIN_CLIENT_SECRET;
const SHOPIFY_ADMIN_TOKEN = process.env.SHOPIFY_ADMIN_API_TOKEN;
const HAS_ADMIN_CLIENT_CREDENTIALS = Boolean(
  SHOPIFY_ADMIN_CLIENT_ID && SHOPIFY_ADMIN_CLIENT_SECRET
);

// 2. Add a quick helper to prevent 401s
const storefrontHeaders = {
  "Content-Type": "application/json",
  "X-Shopify-Storefront-Access-Token": SHOPIFY_STOREFRONT_TOKEN,
};

function adminCredentialsConfigured() {
  return Boolean(
    SHOPIFY_STORE_DOMAIN && (HAS_ADMIN_CLIENT_CREDENTIALS || SHOPIFY_ADMIN_TOKEN)
  );
}

// Kept in memory and renewed 5 minutes before Shopify expires it.
let cachedAdminToken = null; // { token, expiresAt }
let pendingAdminToken = null; // one shared request when several arrive at once

async function requestAdminToken() {
  const response = await fetch(
    `https://${SHOPIFY_STORE_DOMAIN}/admin/oauth/access_token`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: SHOPIFY_ADMIN_CLIENT_ID,
        client_secret: SHOPIFY_ADMIN_CLIENT_SECRET,
      }),
    }
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) {
    // Never log the client secret or the token itself
    throw new Error(
      `Shopify Admin token request failed: ${response.status} ${
        data.error_description || data.error || ""
      }`.trim()
    );
  }
  const lifetimeSeconds = Number(data.expires_in) || 86399;
  cachedAdminToken = {
    token: data.access_token,
    expiresAt: Date.now() + (lifetimeSeconds - 300) * 1000,
  };
  return cachedAdminToken.token;
}

async function getAdminAccessToken() {
  if (!HAS_ADMIN_CLIENT_CREDENTIALS) return SHOPIFY_ADMIN_TOKEN;
  if (cachedAdminToken && Date.now() < cachedAdminToken.expiresAt) {
    return cachedAdminToken.token;
  }
  if (!pendingAdminToken) {
    pendingAdminToken = requestAdminToken().finally(() => {
      pendingAdminToken = null;
    });
  }
  return pendingAdminToken;
}

async function getAdminHeaders() {
  return {
    "Content-Type": "application/json",
    "X-Shopify-Access-Token": await getAdminAccessToken(),
  };
}

/** After a 401, drop the cached token so the next request fetches a fresh one. */
function forgetAdminTokenOn401(response) {
  if (response.status === 401) cachedAdminToken = null;
}

export async function fetchShopifyProducts(
  limit = 12,
  collectionHandle = null
) {
  if (!SHOPIFY_STORE_DOMAIN || !SHOPIFY_STOREFRONT_TOKEN) {
    return [];
  }

  let query;
  let variables = { first: limit };

  if (collectionHandle) {
    query = `
      query GetCollectionProducts($handle: String!, $first: Int) {
        collection(handle: $handle) {
          id
          title
          products(first: $first) {
            edges {
              node {
                id
                title
                handle
                description
                featuredImage {
                  url
                  altText
                }
                images(first: 10) {
                  edges {
                    node {
                      url
                      altText
                    }
                  }
                }
                priceRange {
                  minVariantPrice {
                    amount
                    currencyCode
                  }
                }
                variants(first: 1) {
                  edges {
                    node {
                      id
                    }
                  }
                }
                tags
                totalInventory
              }
            }
          }
        }
      }
    `;
    variables.handle = collectionHandle;
  } else {
    query = `
      query GetProducts($first: Int) {
        products(first: $first) {
          edges {
            node {
              id
              title
              handle
              description
              featuredImage {
                url
                altText
              }
              images(first: 10) {
                edges {
                  node {
                    url
                    altText
                  }
                }
              }
              priceRange {
                minVariantPrice {
                  amount
                  currencyCode
                }
              }
              variants(first: 1) {
                edges {
                  node {
                    id
                  }
                }
              }
              tags
              totalInventory
            }
          }
        }
      }
    `;
  }

  try {
    const response = await fetch(
      `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`,
      {
        method: "POST",
        headers: storefrontHeaders,
        body: JSON.stringify({ query, variables }),
        // Cache for 5 minutes to reduce API calls and improve performance
        next: { revalidate: 300 },
        cache: "force-cache",
      }
    );

    if (!response.ok) {
      throw new Error(`Shopify API error: ${response.statusText} (${response.status})`);
    }

    const result = await response.json();

    if (result.errors) {
      console.error("GraphQL Errors:", result.errors);
      return [];
    }

    // Handle both cases (collection products or all products)
    let productsData;
    if (collectionHandle) {
      productsData = result.data.collection?.products?.edges || [];
    } else {
      productsData = result.data.products.edges;
    }

    // Transform the data to match your expected format
    const products = productsData.map((edge) => {
      const variantId = edge.node.variants?.edges?.[0]?.node?.id || null;
      const galleryUrls = (edge.node.images?.edges || [])
        .map((e) => e.node?.url)
        .filter(Boolean);
      const featuredUrl = edge.node.featuredImage?.url || null;
      const primaryImage = featuredUrl || galleryUrls[0] || null;
      const hoverImage =
        galleryUrls.find((u) => u !== primaryImage) || null;

      return {
        id: edge.node.id,
        variantId, // for Shopify order creation (GID, e.g. gid://shopify/ProductVariant/123)
        Heading: edge.node.title, // Your app expects "Heading"
        description: edge.node.description,
        // Plain amount (e.g. "4500.0"); formatProductPrice() adds "Rs." for display
        price: edge.node.priceRange?.minVariantPrice?.amount || "0",
        currency: edge.node.priceRange?.minVariantPrice?.currencyCode || "PKR",
        tags: edge.node.tags || [],
        inStock: edge.node.totalInventory > 0,
        image: primaryImage,
        hoverImage,
        altText: edge.node.featuredImage?.altText || edge.node.title,
        handle: edge.node.handle,
      };
    });
    
    console.log("Shopify Products Response:", products);
    return products;
  } catch (error) {
    console.error("Error fetching Shopify products:", error);
    return [];
  }
}
/** Extract numeric variant ID from Shopify GID (e.g. gid://shopify/ProductVariant/123 -> 123) */
function variantGidToNumericId(gid) {
  if (!gid || typeof gid !== "string") return null;
  const parts = gid.split("/");
  const last = parts[parts.length - 1];
  const num = parseInt(last, 10);
  return Number.isNaN(num) ? null : num;
}

export async function createOrder(orderData) {
  if (!adminCredentialsConfigured()) {
    throw new Error("Shopify API credentials not configured");
  }

  try {
    // Prepare line items: use variant_id when available (so orders show in Shopify), else custom line item
    const lineItems = orderData.items.map((item) => {
      const variantNumericId = item.variantId ? variantGidToNumericId(item.variantId) : null;
      if (variantNumericId) {
        return {
          variant_id: variantNumericId,
          quantity: item.quantity,
        };
      }
      return {
        title: item.name,
        price: item.price.toString(),
        quantity: item.quantity,
        properties: [
          { name: "product_id", value: String(item.id) },
          { name: "product_name", value: item.name },
          ...(item.image ? [{ name: "image_url", value: item.image }] : []),
        ],
      };
    });

    // Prepare shipping address
    const shippingAddress = {
      first_name: orderData.contact.firstName,
      last_name: orderData.contact.lastName || "",
      address1: orderData.shipping.address,
      city: orderData.shipping.city,
      province: orderData.shipping.province,
      country: "Pakistan",
      country_code: "PK",
      phone: orderData.contact.phone,
      zip: orderData.shipping.zipCode || "",
    };

    // Create order payload
    const customerEmail = orderData.contact.email?.trim();
    const orderPayload = {
      order: {
        // Only send a real email; never invent one
        ...(customerEmail ? { email: customerEmail } : {}),
        phone: orderData.contact.phone,
        line_items: lineItems,
        // Flat delivery fee, so the Shopify order total matches what checkout showed
        shipping_lines: [
          {
            title: "Delivery",
            price: DELIVERY_FEE.toFixed(2),
            code: "DELIVERY",
          },
        ],
        shipping_address: shippingAddress,
        billing_address: shippingAddress,
        financial_status: "pending",
        currency: "PKR",
        note: orderData.notes || "",
        tags:
          orderData.payment.method === "cod"
            ? "Cash on Delivery"
            : "Bank Transfer",
        note_attributes: [
          {
            name: "payment_method",
            value: orderData.payment.method,
          },
          {
            name: "payment_reference",
            value: orderData.payment.reference || "COD",
          },
          {
            name: "delivery_notes",
            value: orderData.notes || "",
          },
        ],
      },
    };

    console.log("Calling Shopify API...", {
      domain: SHOPIFY_STORE_DOMAIN,
      url: `https://${SHOPIFY_STORE_DOMAIN}/admin/api/${SHOPIFY_API_VERSION}/orders.json`,
    });

    // Make API call to create order
    const response = await fetch(
      `https://${SHOPIFY_STORE_DOMAIN}/admin/api/${SHOPIFY_API_VERSION}/orders.json`,
      {
        method: "POST",
        headers: await getAdminHeaders(),
        body: JSON.stringify(orderPayload),
      }
    );
    forgetAdminTokenOn401(response);

    const result = await response.json();

    if (!response.ok) {
      console.error("Shopify API error response:", {
        status: response.status,
        statusText: response.statusText,
        result,
      });
      throw new Error(
        result.errors
          ? JSON.stringify(result.errors)
          : `Shopify API error: ${response.status}`
      );
    }

    if (result.errors) {
      console.error("Shopify order errors:", result.errors);
      throw new Error(JSON.stringify(result.errors));
    }

    console.log("Order created successfully:", result.order);
    return result.order;
  } catch (error) {
    console.error("Create order error:", error);
    throw error;
  }
}

export async function getCustomerOrders(accessToken) {
  const query = `
    query getCustomerOrders($customerAccessToken: String!, $first: Int = 10) {
      customer(customerAccessToken: $customerAccessToken) {
        orders(first: $first, reverse: true) {
          edges {
            node {
              id
              orderNumber
              processedAt
              financialStatus
              fulfillmentStatus
              totalPrice {
                amount
                currencyCode
              }
              lineItems(first: 3) {
                edges {
                  node {
                    title
                    quantity
                    variant {
                      title
                      image {
                        url
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  `;

  const variables = {
    customerAccessToken: accessToken,
    first: 10,
  };

  try {
    const response = await fetch(
      `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`,
      {
        method: "POST",
        headers: storefrontHeaders,
        body: JSON.stringify({ query, variables }),
      }
    );

    const result = await response.json();

    if (result.errors) {
      throw new Error(result.errors[0].message);
    }

    return result.data.customer?.orders?.edges || [];
  } catch (error) {
    console.error("Get customer orders error:", error);
    throw error;
  }
}
export async function loginCustomer(email, password) {
  const mutation = `
    mutation customerAccessTokenCreate($input: CustomerAccessTokenCreateInput!) {
      customerAccessTokenCreate(input: $input) {
        customerAccessToken {
          accessToken
          expiresAt
        }
        customerUserErrors {
          code
          field
          message
        }
      }
    }
  `;

  const variables = {
    input: { email, password },
  };

  try {
    const response = await fetch(
      `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`,
      {
        method: "POST",
        headers: storefrontHeaders,
        body: JSON.stringify({ query: mutation, variables }),
      }
    );

    const result = await response.json();

    if (result.errors) {
      throw new Error(result.errors[0].message);
    }

    if (result.data.customerAccessTokenCreate.customerUserErrors.length > 0) {
      const errors = result.data.customerAccessTokenCreate.customerUserErrors;
      throw new Error(errors.map((err) => err.message).join(", "));
    }

    return result.data.customerAccessTokenCreate.customerAccessToken;
  } catch (error) {
    console.error("Shopify login error:", error);
    throw error;
  }
}

// Function to get customer data using access token
export async function getCustomerData(accessToken) {
  const query = `
    query getCustomer($customerAccessToken: String!) {
      customer(customerAccessToken: $customerAccessToken) {
        id
        firstName
        lastName
        email
        phone
        acceptsMarketing
        createdAt
      }
    }
  `;

  const variables = { customerAccessToken: accessToken };

  try {
    const response = await fetch(
      `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`,
      {
        method: "POST",
        headers: storefrontHeaders,
        body: JSON.stringify({ query, variables }),
      }
    );

    const result = await response.json();

    if (result.errors) {
      throw new Error(result.errors[0].message);
    }

    return result.data.customer;
  } catch (error) {
    console.error("Get customer data error:", error);
    throw error;
  }
}
export async function createCustomerInShopify(customerData) {
  if (!SHOPIFY_STORE_DOMAIN || !SHOPIFY_STOREFRONT_TOKEN) {
    console.error("Missing Shopify environment variables for createCustomerInShopify");
    throw new Error("Shopify API credentials not configured");
  }
  const mutation = `
    mutation customerCreate($input: CustomerCreateInput!) {
      customerCreate(input: $input) {
        customer {
          id
          email
          firstName
          lastName
          phone
        }
        customerUserErrors {
          code
          field
          message
        }
      }
    }
  `;

  // FIX: Format phone for Pakistan OR send null if empty
  let phoneValue = null;

  if (customerData.phone && customerData.phone.trim() !== "") {
    const phone = customerData.phone.trim();

    // Format for Pakistan: +92XXXXXXXXXX
    // Remove all non-digits
    let digits = phone.replace(/\D/g, "");

    // Remove leading 0 if present
    if (digits.startsWith("0")) {
      digits = digits.substring(1);
    }

    // Ensure it starts with Pakistan code (92)
    if (!digits.startsWith("92") && digits.length <= 10) {
      digits = "92" + digits;
    }

    // Add + prefix
    phoneValue = "+" + digits;

    // Basic validation: must be between 12-14 characters total
    // +92 (3 digits) = 12 chars minimum for Pakistan
    if (phoneValue.length < 12 || phoneValue.length > 14) {
      throw new Error(
        "Please enter a valid Pakistani phone number (e.g., 0300 1234567)"
      );
    }
  }

  const variables = {
    input: {
      email: customerData.email,
      password: customerData.password,
      firstName: customerData.firstName,
      lastName: customerData.lastName || null,
      phone: phoneValue, // Formatted phone or null
      acceptsMarketing: customerData.acceptsMarketing || false,
    },
  };

  try {
    const response = await fetch(
      `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`,
      {
        method: "POST",
        headers: storefrontHeaders,
        body: JSON.stringify({ query: mutation, variables }),
      }
    );

    const result = await response.json();

    if (result.errors) {
      throw new Error(result.errors[0].message);
    }

    const createResult = result.data?.customerCreate;
    const userErrors = createResult?.customerUserErrors || [];
    const customer = createResult?.customer;

    if (customer && userErrors.length > 0) {
      const isVerificationOnly = userErrors.every((e) => e.message?.includes("sent an email"));
      if (isVerificationOnly) return customer;
    }
    if (userErrors.length > 0) {
      throw new Error(userErrors.map((e) => e.message).join(", "));
    }
    if (customer) return customer;
    throw new Error("Customer creation failed");
  } catch (error) {
    console.error("Shopify customer creation error:", error);
    throw error;
  }
}

/**
 * Create a customer with email only (no password) via Admin API, then send account invite.
 * Customer receives an email to set their password and activate – use for "email-only" signup.
 * Call from server only (uses the Admin API credentials).
 */
export async function createCustomerWithInviteAdmin(input) {
  const { email, firstName, lastName, phone } = input;
  if (!adminCredentialsConfigured()) {
    throw new Error("Shopify Admin API credentials not configured");
  }
  const url = `https://${SHOPIFY_STORE_DOMAIN}/admin/api/${SHOPIFY_API_VERSION}/graphql.json`;

  // 1) Create customer (Admin API – no password)
  const createMutation = `
    mutation customerCreate($input: CustomerInput!) {
      customerCreate(input: $input) {
        customer { id email firstName lastName phone }
        userErrors { field message }
      }
    }
  `;
  const customerInput = {
    email: email || null,
    firstName: firstName || null,
    lastName: lastName || null,
    phone: phone && phone.trim() !== "" ? formatPhoneForShopify(phone) : null,
  };
  const createRes = await fetch(url, {
    method: "POST",
    headers: await getAdminHeaders(),
    body: JSON.stringify({
      query: createMutation,
      variables: { input: customerInput },
    }),
  });
  forgetAdminTokenOn401(createRes);
  const createJson = await createRes.json();
  if (createJson.errors) {
    throw new Error(createJson.errors[0].message || "Admin API error");
  }
  const userErrors = createJson.data?.customerCreate?.userErrors || [];
  if (userErrors.length > 0) {
    throw new Error(userErrors.map((e) => e.message).join(", "));
  }
  const customer = createJson.data?.customerCreate?.customer;
  if (!customer?.id) {
    throw new Error("Customer creation failed");
  }

  // 2) Send account invite email (customer sets password via link)
  const inviteMutation = `
    mutation customerSendAccountInviteEmail($customerId: ID!) {
      customerSendAccountInviteEmail(customerId: $customerId) {
        customer { id }
        userErrors { field message }
      }
    }
  `;
  const inviteRes = await fetch(url, {
    method: "POST",
    headers: await getAdminHeaders(),
    body: JSON.stringify({
      query: inviteMutation,
      variables: { customerId: customer.id },
    }),
  });
  const inviteJson = await inviteRes.json();
  if (inviteJson.errors) {
    throw new Error(inviteJson.errors[0].message || "Invite API error");
  }
  const inviteErrors = inviteJson.data?.customerSendAccountInviteEmail?.userErrors || [];
  if (inviteErrors.length > 0) {
    throw new Error(inviteErrors.map((e) => e.message).join(", "));
  }

  return { customer: { id: customer.id, email: customer.email, firstName: customer.firstName, lastName: customer.lastName, phone: customer.phone } };
}

function formatPhoneForShopify(phone) {
  const digits = String(phone).replace(/\D/g, "");
  if (digits.startsWith("0")) {
    return "+92" + digits.substring(1);
  }
  if (!digits.startsWith("92") && digits.length <= 10) {
    return "+92" + digits;
  }
  return "+" + digits;
}

/** One Admin API GraphQL request. Server only. */
async function adminGraphql(query, variables) {
  const send = async () =>
    fetch(
      `https://${SHOPIFY_STORE_DOMAIN}/admin/api/${SHOPIFY_API_VERSION}/graphql.json`,
      {
        method: "POST",
        headers: await getAdminHeaders(),
        body: JSON.stringify({ query, variables }),
        cache: "no-store",
      }
    );

  let response = await send();
  if (response.status === 401 && HAS_ADMIN_CLIENT_CREDENTIALS) {
    // The 24-hour token ran out early: fetch a new one and try once more.
    cachedAdminToken = null;
    response = await send();
  }

  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    throw new Error(`Shopify Admin API answered ${response.status}`);
  }
  if (result.errors?.length) {
    throw new Error(result.errors[0].message || "Shopify Admin API error");
  }
  return result.data;
}

/** Put on a customer who asked to delete their account but has orders. */
export const DELETE_REQUESTED_TAG = "delete-requested";

/**
 * Closes a customer's account at their own request. Server only, and only
 * called with the ID Shopify gave for the signed-in customer.
 *
 * Shopify only deletes customers who have never ordered, so:
 *  - No orders: the customer is deleted straight away. Returns "deleted".
 *  - Has orders: Shopify is asked to erase their personal details, which it
 *    does a few days later while keeping the order records. Returns
 *    "erasure-requested". This needs the app permission
 *    write_customer_data_erasure.
 *  - Without that permission the customer is tagged "delete-requested", so the
 *    shop can erase them by hand in Shopify admin. Returns "marked".
 */
export async function closeCustomerAccount(customerId) {
  if (!adminCredentialsConfigured()) {
    throw new Error("Shopify Admin API credentials not configured");
  }
  if (!/^gid:\/\/shopify\/Customer\/\d+$/.test(String(customerId))) {
    throw new Error("Not a Shopify customer ID");
  }

  const deleted = await adminGraphql(
    `mutation RoselleCustomerDelete($id: ID!) {
      customerDelete(input: { id: $id }) {
        deletedCustomerId
        userErrors { field message }
      }
    }`,
    { id: customerId }
  );
  if (deleted?.customerDelete?.deletedCustomerId) return "deleted";

  try {
    const erasure = await adminGraphql(
      `mutation RoselleCustomerErase($customerId: ID!) {
        customerRequestDataErasure(customerId: $customerId) {
          customerId
          userErrors { field message }
        }
      }`,
      { customerId }
    );
    const payload = erasure?.customerRequestDataErasure;
    if (payload?.customerId && !payload.userErrors?.length) {
      return "erasure-requested";
    }
  } catch {
    // The app isn't allowed to ask for this: fall through and tag instead.
  }

  const tagged = await adminGraphql(
    `mutation RoselleCustomerMark($id: ID!, $tags: [String!]!) {
      tagsAdd(id: $id, tags: $tags) {
        node { id }
        userErrors { field message }
      }
    }`,
    { id: customerId, tags: [DELETE_REQUESTED_TAG] }
  );
  const tagErrors = tagged?.tagsAdd?.userErrors || [];
  if (tagErrors.length > 0 || !tagged?.tagsAdd?.node?.id) {
    throw new Error(
      `Could not record the delete request: ${
        tagErrors.map((e) => e.message).join(", ") || "no answer from Shopify"
      }`
    );
  }
  return "marked";
}

/** Send password recovery email to customer (Storefront API) */
export async function customerRecover(email) {
  if (!SHOPIFY_STORE_DOMAIN || !SHOPIFY_STOREFRONT_TOKEN) {
    throw new Error("Shopify API credentials not configured");
  }
  const mutation = `
    mutation customerRecover($email: String!) {
      customerRecover(email: $email) {
        customerUserErrors {
          code
          field
          message
        }
      }
    }
  `;
  const response = await fetch(
    `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: storefrontHeaders,
      body: JSON.stringify({ query: mutation, variables: { email } }),
    }
  );
  const result = await response.json();
  if (result.errors) throw new Error(result.errors[0].message);
  const errors = result.data?.customerRecover?.customerUserErrors || [];
  if (errors.length > 0) {
    throw new Error(errors.map((e) => e.message).join(", "));
  }
  return true;
}

/**
 * Set a new password using the id and token from a password reset email
 * (Storefront API). Returns { accessToken, expiresAt } so the customer can be
 * signed in straight away. A thrown error carries Shopify's `code` and `field`.
 */
export async function customerReset(customerId, resetToken, password) {
  if (!SHOPIFY_STORE_DOMAIN || !SHOPIFY_STOREFRONT_TOKEN) {
    throw new Error("Shopify API credentials not configured");
  }
  const mutation = `
    mutation customerReset($id: ID!, $input: CustomerResetInput!) {
      customerReset(id: $id, input: $input) {
        customerAccessToken {
          accessToken
          expiresAt
        }
        customerUserErrors {
          code
          field
          message
        }
      }
    }
  `;
  const id = String(customerId).startsWith("gid://")
    ? String(customerId)
    : `gid://shopify/Customer/${customerId}`;
  const response = await fetch(
    `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: storefrontHeaders,
      body: JSON.stringify({
        query: mutation,
        variables: { id, input: { resetToken, password } },
      }),
    }
  );
  const result = await response.json();
  if (result.errors) throw new Error(result.errors[0].message);
  const payload = result.data?.customerReset;
  const errors = payload?.customerUserErrors || [];
  if (errors.length > 0) {
    const error = new Error(errors.map((e) => e.message).join(", "));
    error.code = errors[0].code;
    error.field = errors[0].field || [];
    throw error;
  }
  if (!payload?.customerAccessToken) {
    throw new Error("The password could not be saved. Please try again.");
  }
  return payload.customerAccessToken;
}

/**
 * Turn on an invited customer's account and set its first password, using the
 * id and token from Shopify's "Customer account invite" email (Storefront API).
 * Returns { accessToken, expiresAt } like customerReset.
 */
export async function customerActivate(customerId, activationToken, password) {
  if (!SHOPIFY_STORE_DOMAIN || !SHOPIFY_STOREFRONT_TOKEN) {
    throw new Error("Shopify API credentials not configured");
  }
  const mutation = `
    mutation customerActivate($id: ID!, $input: CustomerActivateInput!) {
      customerActivate(id: $id, input: $input) {
        customerAccessToken {
          accessToken
          expiresAt
        }
        customerUserErrors {
          code
          field
          message
        }
      }
    }
  `;
  const id = String(customerId).startsWith("gid://")
    ? String(customerId)
    : `gid://shopify/Customer/${customerId}`;
  const response = await fetch(
    `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: storefrontHeaders,
      body: JSON.stringify({
        query: mutation,
        variables: { id, input: { activationToken, password } },
      }),
    }
  );
  const result = await response.json();
  if (result.errors) throw new Error(result.errors[0].message);
  const payload = result.data?.customerActivate;
  const errors = payload?.customerUserErrors || [];
  if (errors.length > 0) {
    const error = new Error(errors.map((e) => e.message).join(", "));
    error.code = errors[0].code;
    error.field = errors[0].field || [];
    throw error;
  }
  if (!payload?.customerAccessToken) {
    throw new Error("The password could not be saved. Please try again.");
  }
  return payload.customerAccessToken;
}

/** Update customer profile (firstName, lastName, phone). Requires accessToken. */
export async function updateCustomerProfile(accessToken, updates) {
  if (!SHOPIFY_STORE_DOMAIN || !SHOPIFY_STOREFRONT_TOKEN) {
    throw new Error("Shopify API credentials not configured");
  }
  const mutation = `
    mutation customerUpdate($customerAccessToken: String!, $customer: CustomerUpdateInput!) {
      customerUpdate(customerAccessToken: $customerAccessToken, customer: $customer) {
        customer {
          id
          firstName
          lastName
          email
          phone
        }
        customerUserErrors {
          code
          field
          message
        }
      }
    }
  `;
  const customer = {};
  if (updates.firstName != null) customer.firstName = updates.firstName;
  if (updates.lastName != null) customer.lastName = updates.lastName;
  if (updates.phone != null) customer.phone = updates.phone === "" ? null : updates.phone;
  const response = await fetch(
    `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: storefrontHeaders,
      body: JSON.stringify({
        query: mutation,
        variables: { customerAccessToken: accessToken, customer },
      }),
    }
  );
  const result = await response.json();
  if (result.errors) throw new Error(result.errors[0].message);
  const errors = result.data?.customerUpdate?.customerUserErrors || [];
  if (errors.length > 0) {
    throw new Error(errors.map((e) => e.message).join(", "));
  }
  return result.data.customerUpdate.customer;
}

// Add other Storefront API functions as needed
export async function getCustomerAccessToken(email, password) {
  const mutation = `
    mutation customerAccessTokenCreate($input: CustomerAccessTokenCreateInput!) {
      customerAccessTokenCreate(input: $input) {
        customerAccessToken {
          accessToken
          expiresAt
        }
        customerUserErrors {
          code
          field
          message
        }
      }
    }
  `;

  const variables = {
    input: { email, password },
  };

  const response = await fetch(
    `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: storefrontHeaders,
      body: JSON.stringify({ query: mutation, variables }),
    }
  );

  const result = await response.json();
  return result.data.customerAccessTokenCreate;
}

export async function fetchProductByHandle(handle) {
  if (!SHOPIFY_STORE_DOMAIN || !SHOPIFY_STOREFRONT_TOKEN) {
    console.error("Missing Shopify environment variables");
    return null;
  }

  const query = `
    query GetProductByHandle($handle: String!) {
      product(handle: $handle) {
        id
        title
        handle
        description
        descriptionHtml
        vendor
        tags
        featuredImage {
          url
          altText
        }
        images(first: 10) {
          edges {
            node {
              url
              altText
            }
          }
        }
        priceRange {
          minVariantPrice {
            amount
            currencyCode
          }
          maxVariantPrice {
            amount
            currencyCode
          }
        }
        compareAtPriceRange {
          maxVariantPrice {
            amount
            currencyCode
          }
        }
        options {
          name
          values
        }
        variants(first: 10) {
          edges {
            node {
              id
              availableForSale
              price {
                amount
              }
              compareAtPrice {
                amount
              }
            }
          }
        }
      }
    }
  `;

  try {
    const response = await fetch(
      `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`,
      {
        method: "POST",
        headers: storefrontHeaders,
        body: JSON.stringify({ query, variables: { handle } }),
        next: { revalidate: 300 },
        cache: "force-cache",
      }
    );

    if (!response.ok) {
      throw new Error(`Shopify API error: ${response.statusText}`);
    }

    const result = await response.json();

    if (result.errors) {
      console.error("GraphQL Errors:", result.errors);
      return null;
    }

    return result.data.product;
  } catch (error) {
    console.error(`Error fetching product ${handle}:`, error);
    return null;
  }
}
// In app/lib/shopify.js - REPLACE THE EXISTING FUNCTION
// SIMPLE WORKING VERSION - Use this instead
export async function fetchShopifyCollections(first = 10) {
  if (!SHOPIFY_STORE_DOMAIN || !SHOPIFY_STOREFRONT_TOKEN) {
    return [];
  }

  // Simple query without product count
  const query = `
    query GetCollections($first: Int!) {
      collections(first: $first) {
        edges {
          node {
            id
            title
            handle
            description
            image {
              url
              altText
            }
          }
        }
      }
    }
  `;

  try {
    const response = await fetch(
      `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`,
      {
        method: "POST",
        headers: storefrontHeaders,
        body: JSON.stringify({ query, variables: { first } }),
        next: { revalidate: 300 },
        cache: "force-cache",
      }
    );

    if (!response.ok) {
      throw new Error(`Shopify API error: ${response.statusText} (${response.status})`);
    }

    const result = await response.json();

    if (result.errors) {
      console.error("GraphQL Errors:", result.errors);
      return [];
    }

    const collections = result.data.collections.edges.map((edge) => ({
      id: edge.node.id,
      title: edge.node.title,
      handle: edge.node.handle,
      description: edge.node.description,
      image: edge.node.image?.url || null,
      altText: edge.node.image?.altText || edge.node.title,
      // Don't include count - we'll calculate it differently
    }));
    
    console.log("Shopify Collections Response:", collections);
    return collections;
  } catch (error) {
    console.error("Error fetching Shopify collections:", error);
    return [];
  }
}

/** Get a single collection by handle (for collection page title + SEO description) */
export async function getCollectionByHandle(handle) {
  if (!SHOPIFY_STORE_DOMAIN || !SHOPIFY_STOREFRONT_TOKEN || !handle) {
    return null;
  }

  const query = `
    query GetCollectionByHandle($handle: String!) {
      collection(handle: $handle) {
        id
        title
        handle
        description
        descriptionHtml
        image {
          url
          altText
        }
      }
    }
  `;

  try {
    const response = await fetch(
      `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`,
      {
        method: "POST",
        headers: storefrontHeaders,
        body: JSON.stringify({ query, variables: { handle } }),
        next: { revalidate: 300 },
        cache: "force-cache",
      }
    );

    if (!response.ok) {
      throw new Error(`Shopify API error: ${response.statusText} (${response.status})`);
    }

    const result = await response.json();

    if (result.errors) {
      console.error("GraphQL Errors:", result.errors);
      return null;
    }

    const node = result.data?.collection;
    if (!node) return null;

    return {
      id: node.id,
      title: node.title,
      handle: node.handle,
      description: node.description || "",
      descriptionHtml: node.descriptionHtml || "",
      image: node.image?.url || null,
      altText: node.image?.altText || node.title,
    };
  } catch (error) {
    console.error(`Error fetching collection ${handle}:`, error);
    return null;
  }
}

// export async function fetchShopifyProducts() {
//   const SHOPIFY_STORE_DOMAIN = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
//   const SHOPIFY_STOREFRONT_TOKEN = process.env.NEXT_PUBLIC_STOREFRONT_API_TOKEN;

//   if (!SHOPIFY_STORE_DOMAIN || !SHOPIFY_STOREFRONT_TOKEN) {
//     console.error("Missing Shopify environment variables");
//     return [];
//   }

//   const query = `
//     query GetProducts($first: Int = 20) {
//       products(first: $first) {
//         edges {
//           node {
//             id
//             title
//             handle
//             description
//             descriptionHtml
//             featuredImage {
//               url
//               altText
//               width
//               height
//             }
//             priceRange {
//               minVariantPrice {
//                 amount
//                 currencyCode
//               }
//               maxVariantPrice {
//                 amount
//                 currencyCode
//               }
//             }
//             tags
//             totalInventory
//           }
//         }
//       }
//     }
//   `;

//   try {
//     const response = await fetch(
//       `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`,
//       {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           "X-Shopify-Storefront-Access-Token": SHOPIFY_STOREFRONT_TOKEN,
//         },
//         body: JSON.stringify({ query, variables: { first: 12 } }),
//       }
//     );

//     if (!response.ok) {
//       throw new Error(`Shopify API error: ${response.statusText}`);
//     }

//     const result = await response.json();

//     if (result.errors) {
//       console.error("GraphQL Errors:", result.errors);
//       return [];
//     }

//     // Transform the data to a simpler format
//     return result.data.products.edges.map((edge) => ({
//       id: edge.node.id,
//       title: edge.node.title,
//       handle: edge.node.handle,
//       description: edge.node.description,
//       image: edge.node.featuredImage?.url || null,
//       altText: edge.node.featuredImage?.altText || edge.node.title,
//       price: edge.node.priceRange?.minVariantPrice?.amount || "0",
//       currency: edge.node.priceRange?.minVariantPrice?.currencyCode || "USD",
//       tags: edge.node.tags || [],
//       inStock: edge.node.totalInventory > 0,
//     }));
//   } catch (error) {
//     console.error("Error fetching Shopify products:", error);
//     return [];
//   }
// }

// Fetch blogs from Shopify
export async function fetchShopifyBlogs(first = 10) {
  if (!SHOPIFY_STORE_DOMAIN || !SHOPIFY_STOREFRONT_TOKEN) {
    console.error("Missing Shopify environment variables");
    return [];
  }

  const query = `
    query GetBlogs($first: Int!) {
      blogs(first: $first) {
        edges {
          node {
            id
            title
            handle
          }
        }
      }
    }
  `;

  try {
    const response = await fetch(
      `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`,
      {
        method: "POST",
        headers: storefrontHeaders,
        body: JSON.stringify({ query, variables: { first } }),
        next: { revalidate: 300 },
        cache: "force-cache",
      }
    );

    if (!response.ok) {
      throw new Error(`Shopify API error: ${response.statusText}`);
    }

    const result = await response.json();

    if (result.errors) {
      console.error("GraphQL Errors:", result.errors);
      return [];
    }

    return result.data.blogs.edges.map((edge) => ({
      id: edge.node.id,
      title: edge.node.title,
      handle: edge.node.handle,
    }));
  } catch (error) {
    console.error("Error fetching Shopify blogs:", error);
    return [];
  }
}

// Fetch articles from a specific blog
export async function fetchShopifyBlogArticles(blogHandle = BLOG_HANDLE, first = 50) {
  if (!SHOPIFY_STORE_DOMAIN || !SHOPIFY_STOREFRONT_TOKEN) {
    console.error("Missing Shopify environment variables");
    return [];
  }

  const query = `
    query GetBlogArticles($handle: String!, $first: Int!) {
      blog(handle: $handle) {
        id
        title
        handle
        articles(first: $first) {
          edges {
            node {
              id
              title
              handle
              excerpt
              excerptHtml
              content
              contentHtml
              author {
                name
              }
              publishedAt
              tags
              image {
                url
                altText
              }
            }
          }
        }
      }
    }
  `;

  try {
    const response = await fetch(
      `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`,
      {
        method: "POST",
        headers: storefrontHeaders,
        body: JSON.stringify({ query, variables: { handle: blogHandle, first } }),
        next: { revalidate: 3600 },
      }
    );

    if (!response.ok) {
      throw new Error(`Shopify API error: ${response.statusText} (${response.status})`);
    }

    const result = await response.json();

    if (result.errors) {
      console.error("GraphQL Errors:", result.errors);
      // If blog not found, try to list available blogs
      if (result.errors.some(e => e.message?.includes("Could not find") || e.message?.includes("not found"))) {
        console.warn(`Blog with handle "${blogHandle}" not found. Fetching available blogs...`);
        const availableBlogs = await fetchShopifyBlogs(10);
        console.log("Available blogs:", availableBlogs);
        if (availableBlogs.length > 0) {
          console.log(`Try using blog handle: "${availableBlogs[0].handle}"`);
        }
      }
      return [];
    }

    if (!result.data.blog) {
      // Blog handle not found: fall back to the store's first blog (only once)
      const availableBlogs = await fetchShopifyBlogs(10);
      const fallbackHandle = availableBlogs[0]?.handle;
      if (fallbackHandle && fallbackHandle !== blogHandle) {
        console.warn(`Blog "${blogHandle}" not found, using "${fallbackHandle}" instead.`);
        return fetchShopifyBlogArticles(fallbackHandle, first);
      }
      console.warn(`Blog "${blogHandle}" not found and no other blog is available.`);
      return [];
    }

    const articlesData = result.data.blog.articles.edges;
    console.log(`Found ${articlesData.length} articles in blog "${result.data.blog.title}" (handle: "${result.data.blog.handle}")`);
    
    if (articlesData.length === 0) {
      console.warn(`Blog "${result.data.blog.title}" exists but has no published articles.`);
    }

    // Transform Shopify articles to match the expected blog post format
    const articles = articlesData.map((edge) => {
      const article = edge.node;
      const publishedDate = new Date(article.publishedAt);
      const formattedDate = publishedDate.toLocaleDateString("en-US", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      });

      // Calculate read time (rough estimate: 200 words per minute)
      const wordCount = article.contentHtml
        ? article.contentHtml.replace(/<[^>]*>/g, "").split(/\s+/).length
        : 0;
      const readTime = Math.max(1, Math.ceil(wordCount / 200));

      // Extract category from tags or use first tag
      const category = article.tags && article.tags.length > 0 
        ? article.tags[0].charAt(0).toUpperCase() + article.tags[0].slice(1)
        : "General";

      return {
        id: article.id,
        slug: article.handle,
        title: article.title,
        excerpt: article.excerpt || article.excerptHtml?.replace(/<[^>]*>/g, "") || "",
        content: article.contentHtml || article.content || "",
        author: article.author?.name || "Roselle Studio",
        authorRole: "Editor",
        date: formattedDate,
        readTime: `${readTime} min read`,
        category: category,
        tags: article.tags || [],
        image: article.image?.url || "https://images.unsplash.com/photo-1518895312237-a9e23508077d?w=600",
        imageAlt: article.image?.altText || article.title,
        publishedAt: article.publishedAt || null,
        featured: article.tags?.some(tag => tag.toLowerCase().includes("featured")) || false,
      };
    });
    
    console.log("Shopify Blog Articles Response:", articles);
    return articles;
  } catch (error) {
    console.error("Error fetching Shopify blog articles:", error);
    return [];
  }
}

// Fetch a single article by handle
export async function fetchShopifyArticleByHandle(blogHandle, articleHandle) {
  if (!SHOPIFY_STORE_DOMAIN || !SHOPIFY_STOREFRONT_TOKEN) {
    console.error("Missing Shopify environment variables");
    return null;
  }

  const query = `
    query GetArticle($blogHandle: String!, $articleHandle: String!) {
      blog(handle: $blogHandle) {
        id
        title
        articleByHandle(handle: $articleHandle) {
          id
          title
          handle
          excerpt
          excerptHtml
          content
          contentHtml
          author {
            name
          }
          publishedAt
          tags
          image {
            url
            altText
          }
        }
      }
    }
  `;

  try {
    const response = await fetch(
      `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`,
      {
        method: "POST",
        headers: storefrontHeaders,
        body: JSON.stringify({ 
          query, 
          variables: { blogHandle, articleHandle } 
        }),
        next: { revalidate: 300 },
        cache: "force-cache",
      }
    );

    if (!response.ok) {
      throw new Error(`Shopify API error: ${response.statusText}`);
    }

    const result = await response.json();

    if (result.errors) {
      console.error("GraphQL Errors:", result.errors);
      return null;
    }

    if (!result.data.blog) {
      // Blog handle not found: look for the article in the store's first blog (only once)
      const availableBlogs = await fetchShopifyBlogs(10);
      const fallbackHandle = availableBlogs[0]?.handle;
      if (fallbackHandle && fallbackHandle !== blogHandle) {
        return fetchShopifyArticleByHandle(fallbackHandle, articleHandle);
      }
      return null;
    }

    if (!result.data.blog.articleByHandle) {
      return null;
    }

    const article = result.data.blog.articleByHandle;
    const publishedDate = new Date(article.publishedAt);
    const formattedDate = publishedDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });

    const wordCount = article.contentHtml
      ? article.contentHtml.replace(/<[^>]*>/g, "").split(/\s+/).length
      : 0;
    const readTime = Math.max(1, Math.ceil(wordCount / 200));

    const category = article.tags && article.tags.length > 0 
      ? article.tags[0].charAt(0).toUpperCase() + article.tags[0].slice(1)
      : "General";

    return {
      id: article.id,
      slug: article.handle,
      title: article.title,
      excerpt: article.excerpt || article.excerptHtml?.replace(/<[^>]*>/g, "") || "",
      content: article.contentHtml || article.content || "",
      author: article.author?.name || "Roselle Studio",
      authorRole: "Editor",
      date: formattedDate,
      readTime: `${readTime} min read`,
      category: category,
      tags: article.tags || [],
      image: article.image?.url || "https://images.unsplash.com/photo-1518895312237-a9e23508077d?w=600",
      imageAlt: article.image?.altText || article.title,
      publishedAt: article.publishedAt || null,
      featured: article.tags?.some(tag => tag.toLowerCase().includes("featured")) || false,
    };
  } catch (error) {
    console.error("Error fetching Shopify article:", error);
    return null;
  }
}
