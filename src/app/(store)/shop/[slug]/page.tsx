import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductDetailClient } from "@/components/store/ProductDetailClient";
import {
  fetchProductBySlug,
  fetchSiteContent,
  fetchStorefrontProducts,
} from "@/lib/data";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await fetchProductBySlug(slug);
  if (!product) return { title: "Fragrance Not Found" };
  return {
    title: `${product.name} — ${product.tagline}`,
    description: product.description,
  };
}

export default async function ShopProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [siteContent, productRes, allRes] = await Promise.all([
    fetchSiteContent(),
    fetchProductBySlug(slug),
    fetchStorefrontProducts(),
  ]);

  if (!productRes.product) {
    notFound();
  }

  const related = allRes.products
    .filter((p) => p.id !== productRes.product!.id)
    .slice(0, 4);

  return (
    <div className="bg-ivory-100 pt-24 pb-20 lg:pb-0">
      <ProductDetailClient
        product={productRes.product}
        whatsappNumber={siteContent.contact.whatsappNumber}
      />

      {related.length > 0 && (
        <section className="border-t border-ivory-300 bg-ivory-50 py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-10">
            <div className="flex items-center justify-center gap-4">
              <span className="h-px flex-1 max-w-20 bg-gradient-to-r from-transparent to-gold-500/70" />
              <h2 className="font-display text-xl tracking-[0.24em] text-ink-900 uppercase sm:text-2xl">
                You May Also Adore
              </h2>
              <span className="h-px flex-1 max-w-20 bg-gradient-to-l from-transparent to-gold-500/70" />
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-6 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
