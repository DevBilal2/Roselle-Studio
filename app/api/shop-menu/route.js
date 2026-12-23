import { fetchShopifyCollections, fetchShopifyProducts } from "../../lib/shopify";
import { groupShopMenu, SHOP_MENU_FEATURE_FROM } from "../../lib/storeConfig";

// The Shop menu: collections in columns, plus one product for the picture card.
export async function GET() {
  try {
    const collections = await fetchShopifyCollections(50);
    const groups = groupShopMenu(collections);

    let feature = null;
    for (const source of SHOP_MENU_FEATURE_FROM) {
      const [product] = await fetchShopifyProducts(1, source.handle);
      if (product?.handle) {
        feature = {
          label: source.label,
          title: product.Heading || "",
          handle: product.handle,
          image: product.image || null,
          altText: product.altText || product.Heading || "",
          price: product.price,
        };
        break;
      }
    }

    return Response.json({ groups, feature });
  } catch (error) {
    console.error("API shop-menu error:", error);
    return Response.json({ groups: [], feature: null }, { status: 200 });
  }
}
