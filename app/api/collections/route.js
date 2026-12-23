import { fetchShopifyCollections } from "../../lib/shopify";
import { isListedCollection } from "../../lib/storeConfig";

export async function GET() {
  try {
    const collections = await fetchShopifyCollections(50);
    // Menus only list collections with something on sale.
    return Response.json(collections.filter(isListedCollection));
  } catch (error) {
    console.error("API collections error:", error);
    return Response.json([], { status: 200 });
  }
}
