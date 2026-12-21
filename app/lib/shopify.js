// app/lib/shopify.js
// Shopify Storefront and Admin API helpers.
import {
  SHOPIFY_API_VERSION,
  BLOG_HANDLE,
  GIFT_NOTE_MAX,
  findDeliveryArea,
} from "./storeConfig";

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
                availableForSale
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
              availableForSale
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
        // Can it be bought now? A stock count reads 0 for items whose stock
        // isn't tracked (made to order), and the website's key may not read it.
        inStock: Boolean(edge.node.availableForSale),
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
/** Tag on orders where the customer asked for gifts inside a basket. */
const CONFIRM_TAG = "Confirm with customer";

/** The lines a basket's order line carries when the customer asked for
 *  gifts inside: the shop contacts them about what and the extra cost. */
function giftRequestProperties(item) {
  if (!item?.giftsInside) return [];
  const note = String(item.giftNote || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, GIFT_NOTE_MAX);
  return [
    { name: "Gifts inside", value: "Yes, contact the customer" },
    ...(note ? [{ name: "Gift note", value: note }] : []),
  ];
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

  // The delivery charge and the province follow the city (DELIVERY_AREAS in
  // storeConfig.js). The orders route has already refused any other city.
  const deliveryArea = findDeliveryArea(orderData.shipping?.city);
  if (!deliveryArea) {
    throw new Error("We don't deliver to that city");
  }

  try {
    // Prepare line items: use variant_id when available (so orders show in Shopify), else custom line item
    const lineItems = orderData.items.map((item) => {
      const variantNumericId = item.variantId ? variantGidToNumericId(item.variantId) : null;
      const giftProperties = giftRequestProperties(item);
      if (variantNumericId) {
        return {
          variant_id: variantNumericId,
          quantity: item.quantity,
          ...(giftProperties.length ? { properties: giftProperties } : {}),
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
          ...giftProperties,
        ],
      };
    });

    // Prepare shipping address
    const shippingAddress = {
      first_name: orderData.contact.firstName,
      last_name: orderData.contact.lastName || "",
      address1: orderData.shipping.address,
      city: deliveryArea.city,
      province: deliveryArea.province,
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
        // The city's delivery charge, so the Shopify order total matches what checkout showed
        shipping_lines: [
          {
            title: "Delivery",
            price: deliveryArea.fee.toFixed(2),
            code: "DELIVERY",
          },
        ],
        shipping_address: shippingAddress,
        billing_address: shippingAddress,
        financial_status: "pending",
        currency: "PKR",
        note: orderData.notes || "",
        tags: [
          orderData.payment.method === "cod"
            ? "Cash on Delivery"
            : "Bank Transfer",
          // A customer asked for gifts inside a basket: call them first
          ...(orderData.items.some((item) => giftRequestProperties(item).length)
            ? [CONFIRM_TAG]
            : []),
        ].join(", "),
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
        productType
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
            products(first: 4) {
              edges {
                node {
                  images(first: 2) {
                    edges {
                      node {
                        url
                        altText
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
      // Whether anything is on sale in it, and photos of its first products
      // (used when the collection has no picture of its own)
      hasProducts: (edge.node.products?.edges?.length || 0) > 0,
      // Each product's first photo, then each product's second photo
      productImages: [0, 1]
        .flatMap((n) =>
          (edge.node.products?.edges || []).map(
            (p) => p.node.images?.edges?.[n]?.node
          )
        )
        .filter((img) => img?.url)
        .map((img) => ({ url: img.url, altText: img.altText || "" })),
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
