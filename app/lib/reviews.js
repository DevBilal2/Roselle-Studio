// app/lib/reviews.js
// Customer reviews, kept in Shopify (server only).
//
// - Each review is a Shopify entry of the type "Customer review"
//   (metaobject type roselle_review). New ones are saved as Draft; the owner
//   sets them to Active in Shopify, and only Active ones show on the website.
// - Only real buyers can review, in one of two ways:
//   1. A private link the owner sends on WhatsApp: /review/<order number id>/<code>.
//      The codes live on the order in Shopify (metafield roselle.review_links),
//      one per product, each usable once and for LINK_DAYS days.
//   2. A signed-in customer whose orders include the product.
// - Orders with products still waiting for a review carry the tag
//   "review-waiting". It comes off when the last one is reviewed.
import { timingSafeEqual } from "node:crypto";
import { adminGraphql } from "./shopify";

export const REVIEW_TYPE = "roselle_review";
export const WAITING_TAG = "review-waiting";
export const LINKS_NAMESPACE = "roselle";
export const LINKS_KEY = "review_links";
export const LINK_DAYS = 60;

const NAME_MAX = 40;
const BODY_MIN = 3;
const BODY_MAX = 1000;

function sameCode(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && timingSafeEqual(left, right);
}

/** Checks and tidies what the customer typed. Returns { review } or { error }. */
export function cleanReviewInput({ rating, body, author }) {
  const stars = Number(rating);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return { error: "Please choose from 1 to 5 stars." };
  }
  const text = typeof body === "string" ? body.trim().replace(/\s+\n/g, "\n") : "";
  if (text.length < BODY_MIN) return { error: "Please write a few words." };
  if (text.length > BODY_MAX) {
    return { error: `Please keep it under ${BODY_MAX} characters.` };
  }
  const name = typeof author === "string" ? author.trim().split(/\s+/)[0] || "" : "";
  if (!name) return { error: "Please add your first name." };
  return { review: { rating: stars, body: text, author: name.slice(0, NAME_MAX) } };
}

function readLinks(order) {
  try {
    const parsed = JSON.parse(order?.metafield?.value || "{}");
    return Array.isArray(parsed.links) ? parsed.links : [];
  } catch {
    return [];
  }
}

const ORDER_QUERY = `
  query RoselleReviewOrder($id: ID!) {
    order(id: $id) {
      id
      name
      tags
      customer { id }
      metafield(namespace: "${LINKS_NAMESPACE}", key: "${LINKS_KEY}") { value }
      lineItems(first: 50) {
        nodes {
          product {
            id
            title
            handle
            featuredMedia { preview { image { url altText } } }
          }
        }
      }
    }
  }
`;

async function loadOrder(orderId) {
  const data = await adminGraphql(ORDER_QUERY, { id: orderId });
  return data?.order || null;
}

function productInOrder(order, productId) {
  return (order?.lineItems?.nodes || [])
    .map((line) => line.product)
    .find((product) => product?.id === productId) || null;
}

/** All reviews (any status) saved for one order. */
async function reviewsForOrder(orderName) {
  const data = await adminGraphql(
    `query RoselleOrderReviews($q: String!) {
      metaobjects(type: "${REVIEW_TYPE}", first: 50, query: $q) {
        nodes { field(key: "product") { value } field2: field(key: "order_number") { value } }
      }
    }`,
    { q: `fields.order_number:"${orderName.replace(/"/g, "")}"` }
  );
  // The search is a shortcut; check the order number again here
  return (data?.metaobjects?.nodes || []).filter(
    (node) => node.field2?.value === orderName
  );
}

async function alreadyReviewed(orderName, productId) {
  const reviews = await reviewsForOrder(orderName);
  return reviews.some((node) => node.field?.value === productId);
}

/**
 * Looks up a private review link. Returns
 * { ok: true, order, product } or { ok: false, reason } where reason is
 * "missing" (no such link), "used" or "expired".
 */
export async function checkReviewLink(orderNumberId, code) {
  if (!/^\d{1,20}$/.test(String(orderNumberId)) || !/^[A-Za-z0-9_-]{16,64}$/.test(String(code))) {
    return { ok: false, reason: "missing" };
  }
  const order = await loadOrder(`gid://shopify/Order/${orderNumberId}`);
  if (!order) return { ok: false, reason: "missing" };

  const link = readLinks(order).find((entry) => entry?.code && sameCode(entry.code, code));
  if (!link) return { ok: false, reason: "missing" };

  const product = productInOrder(order, link.product);
  if (!product) return { ok: false, reason: "missing" };
  if (link.used || (await alreadyReviewed(order.name, product.id))) {
    return { ok: false, reason: "used", product };
  }
  const made = Date.parse(link.created || "");
  if (Number.isFinite(made) && Date.now() - made > LINK_DAYS * 86400000) {
    return { ok: false, reason: "expired", product };
  }
  return { ok: true, order, product, link };
}

/**
 * For a signed-in customer: the most recent order of theirs that has this
 * product and no review for it yet. Returns { order } or { reason }:
 * "not-bought" or "reviewed".
 */
export async function findOrderToReview(customerId, productId) {
  const data = await adminGraphql(
    `query RoselleCustomerOrdersForReview($id: ID!) {
      customer(id: $id) {
        orders(first: 50, reverse: true) {
          nodes { id name cancelledAt lineItems(first: 50) { nodes { product { id } } } }
        }
      }
    }`,
    { id: customerId }
  );
  const orders = (data?.customer?.orders?.nodes || []).filter(
    (order) =>
      !order.cancelledAt &&
      order.lineItems.nodes.some((line) => line.product?.id === productId)
  );
  if (orders.length === 0) return { reason: "not-bought" };
  for (const order of orders) {
    if (!(await alreadyReviewed(order.name, productId))) {
      return { order: await loadOrder(order.id) };
    }
  }
  return { reason: "reviewed" };
}

/**
 * Saves a review as a Draft in Shopify, then marks the order's link for that
 * product as used and takes the "review-waiting" tag off when nothing is left.
 */
export async function saveReview({ order, productId, review }) {
  const created = await adminGraphql(
    `mutation RoselleReviewCreate($metaobject: MetaobjectCreateInput!) {
      metaobjectCreate(metaobject: $metaobject) {
        metaobject { id }
        userErrors { field message }
      }
    }`,
    {
      metaobject: {
        type: REVIEW_TYPE,
        capabilities: { publishable: { status: "DRAFT" } },
        fields: [
          { key: "product", value: productId },
          { key: "rating", value: String(review.rating) },
          { key: "body", value: review.body },
          { key: "author", value: review.author },
          { key: "order_number", value: order.name },
          { key: "submitted_at", value: new Date().toISOString() },
        ],
      },
    }
  );
  const errors = created?.metaobjectCreate?.userErrors || [];
  if (errors.length || !created?.metaobjectCreate?.metaobject) {
    throw new Error(`Review not saved: ${errors[0]?.message || "no answer"}`);
  }

  // Bookkeeping on the order. The review is already saved, so a failure here
  // is logged, not shown to the customer.
  try {
    const now = new Date().toISOString();
    const links = readLinks(order).map((entry) =>
      entry.product === productId && !entry.used ? { ...entry, used: now } : entry
    );
    if (links.length) {
      await adminGraphql(
        `mutation RoselleReviewLinksSave($metafields: [MetafieldsSetInput!]!) {
          metafieldsSet(metafields: $metafields) { userErrors { field message } }
        }`,
        {
          metafields: [
            {
              ownerId: order.id,
              namespace: LINKS_NAMESPACE,
              key: LINKS_KEY,
              type: "json",
              value: JSON.stringify({ links }),
            },
          ],
        }
      );
    }
    const stillWaiting = links.some((entry) => !entry.used);
    if (!stillWaiting && (order.tags || []).includes(WAITING_TAG)) {
      await adminGraphql(
        `mutation RoselleReviewTagOff($id: ID!, $tags: [String!]!) {
          tagsRemove(id: $id, tags: $tags) { userErrors { field message } }
        }`,
        { id: order.id, tags: [WAITING_TAG] }
      );
    }
  } catch (error) {
    console.error("Review saved, but the order's review links were not updated:", error);
  }
}

/** Approved (Active) reviews for one product, newest first. */
export async function fetchApprovedReviews(productId) {
  const data = await adminGraphql(
    `query RoselleProductReviews($q: String!) {
      metaobjects(type: "${REVIEW_TYPE}", first: 100, query: $q, sortKey: "updated_at", reverse: true) {
        nodes {
          id
          capabilities { publishable { status } }
          product: field(key: "product") { value }
          rating: field(key: "rating") { value }
          body: field(key: "body") { value }
          author: field(key: "author") { value }
          submittedAt: field(key: "submitted_at") { value }
        }
      }
    }`,
    { q: `fields.product:"${productId.replace(/"/g, "")}"` }
  );
  return (data?.metaobjects?.nodes || [])
    .filter(
      (node) =>
        node.capabilities?.publishable?.status === "ACTIVE" &&
        node.product?.value === productId
    )
    .map((node) => ({
      id: node.id,
      rating: Number(node.rating?.value) || 0,
      body: node.body?.value || "",
      author: node.author?.value || "",
      date: node.submittedAt?.value || null,
    }))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
}
