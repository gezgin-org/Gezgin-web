import type { Metadata } from "next";
import { CategoryCard } from "@/components/store/CategoryCard";
import {
  fetchSiteContent,
  fetchStorefrontCategories,
  fetchStorefrontProducts,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Our Collection",
  description:
    "Explore GEZGIN fragrance categories — Signature Trio, Oud & Woody, Amber & Oriental, and Floral & Musk.",
};

export const revalidate = 60;

export default async function CollectionPage() {
  const [siteContent, catRes, prodRes] = await Promise.all([
    fetchSiteContent(),
    fetchStorefrontCategories(),
    fetchStorefrontProducts(),
  ]);

  const categories = catRes.categories;
  const products = prodRes.products;

  return (
    <>
      <section className="luxury-silk-bg pt-32 pb-16 text-center text-ivory-50 sm:pt-36 sm:pb-20">
        <div className="mx-auto max-w-3xl px-4">
          <p className="text-xs font-semibold tracking-[0.3em] text-gold-400 uppercase">
            {siteContent.collection.eyebrow}
          </p>
          <h1 className="mt-3 font-display text-3xl font-normal tracking-[0.2em] uppercase sm:text-5xl">
            {siteContent.collection.heading}
          </h1>
          <div className="mx-auto my-5 h-px w-28 gold-hairline" />
          <p className="font-serif text-lg italic text-ivory-200/80 sm:text-xl">
            {siteContent.collection.subtitle}
          </p>
        </div>
      </section>

      <section className="bg-ivory-100 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          {categories.length === 0 ? (
            <div className="rounded-sm border border-ivory-300 bg-ivory-50 p-12 text-center">
              <p className="font-display text-lg tracking-[0.16em] text-ink-900 uppercase">
                No Categories Available
              </p>
              <p className="mt-2 font-serif text-base italic text-ink-500">
                Categories added in the Admin Panel will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
              {categories.map((category) => {
                const count = products.filter(
                  (p) =>
                    p.category_id === category.id ||
                    p.category?.slug === category.slug
                ).length;
                return (
                  <CategoryCard
                    key={category.id}
                    category={category}
                    productCount={count}
                  />
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
