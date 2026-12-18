import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, ShieldCheck, Truck } from "lucide-react";
import { CategoryCard } from "@/components/store/CategoryCard";
import { HomeHero } from "@/components/store/HomeHero";
import { HomeProductsRow } from "@/components/store/HomeProductsRow";
import {
  fetchSiteContent,
  fetchStorefrontCategories,
  fetchStorefrontProducts,
} from "@/lib/data";
import { formatPrice } from "@/lib/utils";

export const revalidate = 60;

export default async function HomePage() {
  const [siteContent, categoriesRes, productsRes] = await Promise.all([
    fetchSiteContent(),
    fetchStorefrontCategories(),
    fetchStorefrontProducts(),
  ]);

  const categories = categoriesRes.categories;
  const products = productsRes.products;

  return (
    <>
      {/* Full-Bleed Hero Banner (Separate Desktop & Mobile Background Images from Admin CMS) */}
      <HomeHero hero={siteContent.hero} />

      {/* OUR COLLECTION — Categories Display (Image + Name) */}
      <section className="bg-ivory-100 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <div className="flex items-center justify-center gap-4 sm:gap-6">
              <span className="h-px flex-1 max-w-24 bg-gradient-to-r from-transparent to-gold-500/70" />
              <h2 className="font-display text-2xl font-medium tracking-[0.26em] text-ink-900 uppercase sm:text-3xl">
                {siteContent.collection.heading}
              </h2>
              <span className="h-px flex-1 max-w-24 bg-gradient-to-l from-transparent to-gold-500/70" />
            </div>
            <p className="mt-3 font-serif text-lg italic text-ink-500 sm:text-xl">
              {siteContent.collection.subtitle}
            </p>
          </div>

          {/* Categories Grid (2 cols on mobile, 4 cols on desktop) */}
          <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-6 lg:grid-cols-4">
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

          <div className="mt-10 text-center">
            <Link
              href="/collection"
              className="group inline-flex items-center gap-3 rounded-sm border border-navy-900/30 px-7 py-3 text-xs font-semibold tracking-[0.22em] text-navy-950 uppercase transition hover:border-navy-950 hover:bg-navy-950 hover:text-gold-300"
            >
              View All Categories
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* SIGNATURE FRAGRANCES — Desktop Single-Row X-Axis | Mobile 2 Cards Per Row */}
      <section className="border-t border-ivory-300/80 bg-ivory-50 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
            <div>
              <p className="text-xs font-semibold tracking-[0.28em] text-gold-600 uppercase">
                Signature Creations
              </p>
              <h2 className="mt-2 font-display text-2xl font-medium tracking-[0.2em] text-ink-900 uppercase sm:text-3xl">
                Our Fragrances
              </h2>
            </div>
            <Link
              href="/shop"
              className="group inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-navy-950 uppercase transition hover:text-gold-600"
            >
              Shop All Perfumes
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="mt-8">
            <HomeProductsRow products={products} />
          </div>
        </div>
      </section>

      {/* Editorial Brand Craftsmanship Showcase */}
      <section className="luxury-silk-bg py-16 text-ivory-50 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="relative lg:col-span-6">
              <div className="relative aspect-[16/11] w-full overflow-hidden rounded-sm border border-gold-400/20 shadow-2xl shadow-black/50">
                <Image
                  src={siteContent.story.atelierImage || "/images/atelier.jpg"}
                  alt="GEZGIN Perfumery Atelier"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="absolute -right-3 -bottom-4 hidden border border-gold-400/30 bg-navy-950/95 px-6 py-4 shadow-xl sm:block">
                <p className="font-display text-xs tracking-[0.22em] text-gold-300 uppercase">
                  30% Pure Perfume Oil
                </p>
                <p className="mt-0.5 font-serif text-sm italic text-ivory-200/75">
                  Aged 12 weeks for deeper scent
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 lg:pl-6">
              <p className="text-xs font-semibold tracking-[0.28em] text-gold-400 uppercase">
                {siteContent.story.eyebrow}
              </p>
              <h2 className="mt-3 font-display text-2xl leading-snug font-normal tracking-[0.08em] text-ivory-50 sm:text-4xl">
                {siteContent.story.heading}
              </h2>
              <p className="mt-5 font-serif text-xl italic leading-relaxed text-gold-300/90">
                &ldquo;{siteContent.story.quote}&rdquo;
              </p>
              <p className="mt-4 text-sm leading-relaxed text-ivory-200/75 sm:text-base">
                {siteContent.story.lead}
              </p>
              <div className="mt-8">
                <Link
                  href="/shop"
                  className="group inline-flex items-center gap-3 rounded-sm bg-gold-400 px-7 py-3.5 text-xs font-semibold tracking-[0.2em] text-navy-950 uppercase transition hover:bg-gold-300"
                >
                  Shop The Collection
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Subtle 10% Charity Pledge Band (Only shown when enabled in Admin CMS) */}
      {siteContent.charity.enabled && (
        <section className="border-t border-gold-400/20 bg-navy-950 py-12 text-ivory-50 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col items-start justify-between gap-8 rounded-xl border border-gold-400/20 bg-navy-900/60 p-6 sm:p-8 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <p className="text-[11px] font-semibold tracking-[0.26em] text-gold-400 uppercase">
                  {siteContent.charity.eyebrow || "OUR HOUSE PLEDGE"}
                </p>
                <h2 className="mt-2 font-display text-xl tracking-[0.12em] text-ivory-50 uppercase sm:text-2xl">
                  {siteContent.charity.percentage}% of Every Order Goes to Charity
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ivory-200/75">
                  {siteContent.charity.subtitle}
                </p>
                <Link
                  href="/charity"
                  className="group mt-4 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-gold-300 uppercase transition hover:text-gold-400"
                >
                  View Charity Ledger
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>

              <div className="grid w-full grid-cols-3 gap-3 sm:gap-4 lg:w-auto">
                <div className="rounded-lg border border-gold-400/15 bg-navy-950/80 px-3.5 py-3 text-center sm:px-5">
                  <p className="text-[10px] tracking-[0.14em] text-ivory-200/55 uppercase">
                    Raised
                  </p>
                  <p className="mt-1 font-display text-base font-semibold text-ivory-50 sm:text-xl">
                    {formatPrice(
                      siteContent.charity.totalRaised,
                      siteContent.contact.currencySymbol
                    )}
                  </p>
                </div>
                <div className="rounded-lg border border-gold-400/30 bg-navy-950/80 px-3.5 py-3 text-center sm:px-5">
                  <p className="text-[10px] tracking-[0.14em] text-gold-300/80 uppercase">
                    Donated
                  </p>
                  <p className="mt-1 font-display text-base font-semibold text-gold-400 sm:text-xl">
                    {formatPrice(
                      siteContent.charity.totalDonated,
                      siteContent.contact.currencySymbol
                    )}
                  </p>
                </div>
                <div className="rounded-lg border border-gold-400/15 bg-navy-950/80 px-3.5 py-3 text-center sm:px-5">
                  <p className="text-[10px] tracking-[0.14em] text-ivory-200/55 uppercase">
                    Available
                  </p>
                  <p className="mt-1 font-display text-base font-semibold text-emerald-300 sm:text-xl">
                    {formatPrice(
                      siteContent.charity.availableFund,
                      siteContent.contact.currencySymbol
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Luxury Promise Strip */}
      <section className="border-t border-ivory-300 bg-ivory-50 py-14">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:grid-cols-3 sm:px-6 lg:px-10">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-gold-500/35 bg-ivory-200/80 text-gold-600">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold tracking-[0.16em] text-ink-900 uppercase">
                Long-Lasting Perfume
              </h3>
              <p className="mt-1 text-sm text-ink-500">
                High-concentration perfume oil crafted for 12-hour long-lasting scent.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-gold-500/35 bg-ivory-200/80 text-gold-600">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold tracking-[0.16em] text-ink-900 uppercase">
                Pan-India Delivery
              </h3>
              <p className="mt-1 text-sm text-ink-500">
                Direct personal order confirmation and signature gift-ready packaging.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-gold-500/35 bg-ivory-200/80 text-gold-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold tracking-[0.16em] text-ink-900 uppercase">
                Small-Batch Guarantee
              </h3>
              <p className="mt-1 text-sm text-ink-500">
                Every bottle is hand-filled, sealed, and quality checked in our studio.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
