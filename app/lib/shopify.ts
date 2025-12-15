// app/lib/shopify.ts

const storeDomain = process.env.SHOPIFY_STORE_DOMAIN!;
const storefrontToken = process.env.SHOPIFY_STOREFRONT_API_TOKEN!;
const apiVersion = process.env.SHOPIFY_API_VERSION || "2024-01";

if (!storeDomain || !storefrontToken) {
  throw new Error("Missing SHOPIFY_STORE_DOMAIN or SHOPIFY_STOREFRONT_API_TOKEN env vars");
}

const endpoint = `https://${storeDomain}/api/${apiVersion}/graphql.json`;

type ShopifyProduct = {
  id: string;
  handle: string;
  title: string;
  description: string;
  featuredImage?: {
    url: string;
    altText?: string | null;
  } | null;
  price?: string;
};

async function shopifyFetch<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": storefrontToken,
    },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    const text = await res.text();
    console.error("Shopify API error:", text);
    throw new Error(`Shopify API error: ${res.status}`);
  }

  const json = await res.json();
  if (json.errors) {
    console.error("Shopify GraphQL errors:", json.errors);
    throw new Error("Shopify GraphQL errors");
  }

  return json.data;
}

export async function getProducts(limit = 12): Promise<ShopifyProduct[]> {
  const query = `
    query Products($limit: Int!) {
      products(first: $limit) {
        edges {
          node {
            id
            handle
            title
            description
            featuredImage {
              url
              altText
            }
            priceRange {
              minVariantPrice {
                amount
                currencyCode
              }
            }
          }
        }
      }
    }
  `;

  const data = await shopifyFetch<{
    products: { edges: { node: any }[] };
  }>(query, { limit });

  return data.products.edges.map(({ node }) => ({
    id: node.id,
    handle: node.handle,
    title: node.title,
    description: node.description,
    featuredImage: node.featuredImage,
    price: node.priceRange?.minVariantPrice
      ? `${Number(node.priceRange.minVariantPrice.amount).toFixed(2)} ${node.priceRange.minVariantPrice.currencyCode}`
      : undefined,
  }));
}

export function productShopifyUrl(handle: string): string {
  return `https://${storeDomain}/products/${handle}`;
}

