// app/products/[handle]/page.js
import ProductDetail from "../../Components/DetailPage/ProductDetail";
import { fetchProductByHandle, fetchShopifyProducts } from "../../lib/shopify";
import { notFound } from "next/navigation";
import {
  DELIVERY_SUMMARY,
  SHARE_IMAGE,
  isFlowerProduct,
  offersGiftsInside,
} from "../../lib/storeConfig";

// Note: Cannot use runtime: 'edge' with generateStaticParams
// Static generation provides better performance for product pages

export async function generateMetadata({ params }) {
  const { handle } = await params;
  const product = await fetchProductByHandle(handle);
  if (!product) return { title: "Product Not Found" };
  const title = product.title;
  const plainDesc =
    product.description?.replace(/<[^>]*>/g, "").trim().substring(0, 160) ||
    `Buy ${title} – artificial flowers in Lahore, Pakistan. Roselle Studio.`;
  const imageUrl = product.featuredImage?.url;
  return {
    title: `${title} | Artificial Flowers Lahore`,
    description: plainDesc,
    openGraph: {
      title: `${title} | Roselle Studio Lahore`,
      description: plainDesc,
      images: imageUrl ? [{ url: imageUrl, width: 800, height: 800, alt: title }] : [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Roselle Studio`,
      description: plainDesc,
    },
    alternates: { canonical: `/products/${handle}` },
  };
}

export default async function ProductPage({ params }) {
  const { handle } = await params;

  // Fetch product data from Shopify
  const product = await fetchProductByHandle(handle);

  if (!product) {
    notFound();
  }

  // Transform Shopify data to match component structure
  const firstVariantId = product.variants?.edges?.[0]?.node?.id || null;
  const priceAmount = parseFloat(product.priceRange?.minVariantPrice?.amount || "0");
  const compareAtAmount = parseFloat(
    product.compareAtPriceRange?.maxVariantPrice?.amount || "0"
  );
  const currency = product.priceRange?.minVariantPrice?.currencyCode || "PKR";
  const onSale = compareAtAmount > priceAmount && priceAmount > 0;
  const transformedProduct = {
    id: product.id,
    variantId: firstVariantId,
    Heading: product.title,
    handle: product.handle,
    description: product.description?.replace(/<[^>]*>/g, "").substring(0, 150),
    fullDescription: product.description?.replace(/<[^>]*>/g, ""),
    brand: product.vendor || "Roselle Studio",
    image: product.featuredImage?.url,
    images: product.images?.edges?.map((edge) => edge.node.url) || [],
    // Plain amounts; ProductDetail formats them as "Rs."
    price: String(priceAmount),
    currency,
    originalPrice: onSale ? String(compareAtAmount) : null,
    tags: product.tags || [],
    colors: product.options?.find((opt) => opt.name === "Color")?.values || [],
    sizes: product.options?.find((opt) => opt.name === "Size")?.values || [],
    isNew: product.tags?.includes("new") || false,
    bestSeller: product.tags?.includes("best-seller") || false,
    discount: onSale
      ? Math.round((1 - priceAmount / compareAtAmount) * 100)
      : null,
    shipping: DELIVERY_SUMMARY,
    // Care instructions are written for artificial flowers only
    isFlower: isFlowerProduct(product.productType),
    // Gift baskets: the customer can ask for gifts inside
    offersGifts: offersGiftsInside(product.productType),
    inStock: product.variants?.edges[0]?.node?.availableForSale || false,
  };

  return <ProductDetail product={transformedProduct} />;
}

// Generate static paths for product pages
export async function generateStaticParams() {
  // Fetch all product handles from Shopify
  const products = await fetchShopifyProducts(100);
  return products.map((product) => ({
    handle: product.handle,
  }));
}
