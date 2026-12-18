import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { fetchSiteContent } from "@/lib/data";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "10% to Charity — Our Giving Pledge",
  description:
    "10% of every GEZGIN perfume order goes directly to charity. Explore our live transparency ledger, total raised, donated amount, and available fund.",
};

export const revalidate = 60;

export default async function CharityPage() {
  const { charity, contact } = await fetchSiteContent();
  const currency = contact.currencySymbol || "₹";

  return (
    <>
      {/* Editorial Midnight Navy Header */}
      <section className="luxury-silk-bg pt-32 pb-16 text-center text-ivory-50 sm:pt-36 sm:pb-20">
        <div className="mx-auto max-w-3xl px-4">
          <p className="text-xs font-semibold tracking-[0.28em] text-gold-400 uppercase">
            {charity.eyebrow || "OUR HOUSE PLEDGE"}
          </p>
          <h1 className="mt-4 font-display text-3xl leading-snug font-normal tracking-[0.14em] uppercase sm:text-5xl">
            {charity.heading}
          </h1>
          <div className="mx-auto my-6 h-px w-28 gold-hairline" />
          <p className="font-serif text-lg italic leading-relaxed text-ivory-200/85 sm:text-xl">
            {charity.subtitle}
          </p>
        </div>
      </section>

      {/* Transparency Ledger — 3 Live Admin-Updated Cards */}
      <section className="bg-ivory-100 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
            <div>
              <p className="text-xs font-semibold tracking-[0.24em] text-gold-600 uppercase">
                Transparency Ledger
              </p>
              <h2 className="mt-1 font-display text-xl tracking-[0.14em] text-ink-900 uppercase sm:text-2xl">
                {charity.programName || "GEZGIN Giving"} Fund Summary
              </h2>
            </div>
            {charity.lastUpdated && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ivory-300 bg-ivory-50 px-3.5 py-1 text-xs text-ink-500">
                <Calendar className="h-3.5 w-3.5 text-gold-600" />
                Updated: {charity.lastUpdated}
              </span>
            )}
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
            {/* Total Raised */}
            <div className="rounded-xl border border-ivory-300 bg-ivory-50 p-6 shadow-xs">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-ink-500 uppercase">
                Total Raised ({charity.percentage}% Share)
              </p>
              <p className="mt-3 font-display text-3xl font-semibold text-navy-950 sm:text-4xl">
                {formatPrice(charity.totalRaised, currency)}
              </p>
              <p className="mt-2 text-xs text-ink-500">
                Cumulative {charity.percentage}% set aside from customer orders.
              </p>
            </div>

            {/* Donated So Far */}
            <div className="rounded-xl border border-gold-400/40 bg-navy-950 p-6 text-ivory-50 shadow-md">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-300 uppercase">
                Donated to Charity
              </p>
              <p className="mt-3 font-display text-3xl font-semibold text-gold-400 sm:text-4xl">
                {formatPrice(charity.totalDonated, currency)}
              </p>
              <p className="mt-2 text-xs text-ivory-200/70">
                Directly distributed towards community support &amp; welfare.
              </p>
            </div>

            {/* Available Fund */}
            <div className="rounded-xl border border-ivory-300 bg-ivory-50 p-6 shadow-xs">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-ink-500 uppercase">
                Current Available Fund
              </p>
              <p className="mt-3 font-display text-3xl font-semibold text-emerald-800 sm:text-4xl">
                {formatPrice(charity.availableFund, currency)}
              </p>
              <p className="mt-2 text-xs text-ink-500">
                Reserved and ready for our upcoming charity distribution.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission Story & Cover Image */}
      <section className="border-t border-ivory-300/80 bg-ivory-50 py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-10">
          <div className="space-y-5 lg:col-span-6">
            <p className="text-xs font-semibold tracking-[0.26em] text-gold-600 uppercase">
              Why We Give
            </p>
            <h2 className="font-display text-2xl tracking-[0.12em] text-ink-900 uppercase sm:text-3xl">
              {charity.missionTitle}
            </h2>
            <p className="text-sm leading-relaxed text-ink-700 sm:text-base whitespace-pre-line">
              {charity.missionBody}
            </p>

            <div className="pt-2">
              <Link
                href="/shop"
                className="group inline-flex items-center gap-3 rounded-sm bg-navy-950 px-7 py-3.5 text-xs font-semibold tracking-[0.2em] text-gold-300 uppercase transition hover:bg-navy-800"
              >
                Explore Fragrances
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[16/11] w-full overflow-hidden rounded-xl border border-ivory-300 shadow-lg">
              <Image
                src={charity.coverImage || "/images/atelier.jpg"}
                alt={charity.missionTitle}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How Every Bottle Helps — 3 Simple Steps */}
      <section className="luxury-silk-bg py-16 text-ivory-50">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
          <div className="text-center">
            <p className="text-xs font-semibold tracking-[0.28em] text-gold-400 uppercase">
              Simple &amp; Transparent
            </p>
            <h2 className="mt-2 font-display text-2xl tracking-[0.16em] uppercase sm:text-3xl">
              How Every Order Contributes
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rounded-xl border border-gold-400/20 bg-navy-900/70 p-6">
              <span className="font-display text-xs tracking-[0.24em] text-gold-400">
                01
              </span>
              <h3 className="mt-3 font-display text-base tracking-[0.14em] uppercase">
                You Choose Your Scent
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ivory-200/75">
                Order any GEZGIN perfume at our standard price—there is never an
                extra charge added for charity.
              </p>
            </div>

            <div className="rounded-xl border border-gold-400/20 bg-navy-900/70 p-6">
              <span className="font-display text-xs tracking-[0.24em] text-gold-400">
                02
              </span>
              <h3 className="mt-3 font-display text-base tracking-[0.14em] uppercase">
                We Set Aside {charity.percentage}%
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ivory-200/75">
                {charity.percentage}% of your confirmed order value is added
                directly to our charity fund ledger.
              </p>
            </div>

            <div className="rounded-xl border border-gold-400/20 bg-navy-900/70 p-6">
              <span className="font-display text-xs tracking-[0.24em] text-gold-400">
                03
              </span>
              <h3 className="mt-3 font-display text-base tracking-[0.14em] uppercase">
                Direct Community Support
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ivory-200/75">
                Collected funds are donated directly to local food, education,
                and essential welfare drives—and shared right here.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Donation Updates (Admin CMS Managed) */}
      {charity.updates && charity.updates.length > 0 && (
        <section className="bg-ivory-100 py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
            <div className="text-center">
              <p className="text-xs font-semibold tracking-[0.26em] text-gold-600 uppercase">
                Giving Updates
              </p>
              <h2 className="mt-2 font-display text-2xl tracking-[0.16em] text-ink-900 uppercase sm:text-3xl">
                Recent Charity Contributions
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {charity.updates.map((item) => (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-xl border border-ivory-300 bg-ivory-50 shadow-xs"
                >
                  {item.image_url && (
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-navy-950">
                      <Image
                        src={item.image_url}
                        alt={item.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium tracking-[0.14em] text-ink-500 uppercase">
                        {item.date}
                      </span>
                      <span className="rounded-md bg-navy-950 px-2.5 py-0.5 font-display text-xs font-semibold text-gold-300">
                        {formatPrice(item.amount, currency)}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-base font-medium tracking-[0.1em] text-ink-900 uppercase">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-600">
                      {item.note}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
