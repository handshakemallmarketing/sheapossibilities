// app/page.tsx

import { getProducts, productShopifyUrl } from "./lib/shopify";

export const revalidate = 60; // ISR – regenerate every 60s

export default async function HomePage() {
  const products = await getProducts(12);

  return (
    <main className="min-h-screen bg-neutral-50">
      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-16 pb-10">
        <p className="text-sm tracking-[0.2em] uppercase text-amber-700">
          Shea Possibilities
        </p>
        <h1 className="mt-3 text-4xl md:text-5xl font-semibold text-slate-900">
          Deep moisture for skin that never settles.
        </h1>
        <p className="mt-4 max-w-2xl text-slate-600">
          Shea butters, body oils, and hair elixirs crafted to fight dryness,
          ashiness, and dullness—without heavy build up. Powered by shea and
          nutrient-dense botanical oils.
        </p>
      </section>

      {/* Product grid */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">
          Featured formulas
        </h2>

        {products.length === 0 && (
          <p className="text-slate-600">
            No products found yet. Make sure your Shopify Storefront API app is
            installed and products are available to sales channels.
          </p>
        )}

        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <article
              key={product.id}
              className="bg-white rounded-xl shadow-sm border border-slate-100 flex flex-col overflow-hidden"
            >
              {product.featuredImage?.url && (
                <div className="aspect-[4/3] overflow-hidden bg-neutral-100">
                  <img
                    src={product.featuredImage.url}
                    alt={product.featuredImage.altText ?? product.title}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                </div>
              )}

              <div className="flex flex-col flex-1 p-4">
                <h3 className="font-semibold text-slate-900 line-clamp-2">
                  {product.title}
                </h3>
                {product.price && (
                  <p className="mt-1 text-amber-800 font-medium">
                    {product.price}
                  </p>
                )}
                <p className="mt-2 text-sm text-slate-600 line-clamp-3">
                  {product.description || "Nourishing care for skin and hair."}
                </p>

                <div className="mt-4 flex gap-2">
                  <a
                    href={productShopifyUrl(product.handle)}
                    className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors"
                  >
                    View &amp; Checkout
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

