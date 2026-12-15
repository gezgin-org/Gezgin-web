import type { Metadata } from "next";
import { ShopClient } from "@/components/store/ShopClient";
import {
  fetchSiteContent,
  fetchStorefrontCategories,
  fetchStorefrontProducts,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Shop All Perfumes",
  description:
    "Shop all GEZGIN luxury Extraits de Parfum crafted with rare oud, saffron, amber, and musk.",
};

export const revalidate = 60;

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const [siteContent, prodRes, catRes] = await Promise.all([
    fetchSiteContent(),
    fetchStorefrontProducts(),
    fetchStorefrontCategories(),
  ]);

  return (
    <section className="min-h-screen bg-ivory-100 pt-28 pb-16 md:pt-28">
      <ShopClient
        initialProducts={prodRes.products}
        initialCategories={catRes.categories}
        initialCategorySlug={params.category || "all"}
        whatsappNumber={siteContent.contact.whatsappNumber}
      />
    </section>
  );
}
