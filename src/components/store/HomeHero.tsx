"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { HeroContent } from "@/types";

interface HomeHeroProps {
  hero: HeroContent;
}

export function HomeHero({ hero }: HomeHeroProps) {
  const desktopBg =
    hero.desktopBgImage || hero.heroImage || "/images/hero-trio.jpg";
  const mobileBg =
    hero.mobileBgImage ||
    hero.desktopBgImage ||
    hero.heroImage ||
    "/images/razmir-dark.jpg";

  return (
    <section className="relative flex min-h-[86vh] flex-col overflow-hidden bg-[#040d1a] pt-24 text-ivory-50 md:min-h-[620px] md:h-[min(56vw,780px)] md:flex-row md:items-center md:pt-28">
      {/* Desktop Full-Bleed Background Image — starts below navbar, never crops bottle caps */}
      <div className="absolute inset-x-0 top-16 bottom-0 hidden md:block">
        <Image
          src={desktopBg}
          alt="GEZGIN Luxury Fragrances"
          fill
          priority
          sizes="100vw"
          className="object-contain object-right-bottom"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#040d1a] via-[#040d1a]/35 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#040d1a] to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#040d1a]/60 to-transparent" />
      </div>

      {/* Mobile Full-Bleed Background Image */}
      <div className="absolute inset-0 md:hidden">
        <Image
          src={mobileBg}
          alt="GEZGIN Luxury Fragrances"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-[#040d1a]/85 via-[#040d1a]/40 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#040d1a]/95 via-[#040d1a]/60 to-transparent" />
      </div>

      {/* Mobile Foreground: Texts on Top, Open Bottle in Middle, Outlined Gold Button on Bottom */}
      <div className="relative z-10 flex flex-1 flex-col justify-between px-6 pt-5 pb-10 text-center md:hidden">
        <div className="animate-fade-in-up">
          <h1 className="font-display text-[32px] leading-[1.15] font-normal tracking-[0.07em] text-ivory-50">
            <span className="block">{hero.titleLine1}</span>
            <span className="block">{hero.titleLine2}</span>
            <span className="block text-gold-400">{hero.titleHighlight}</span>
          </h1>
          <p className="mt-2.5 font-serif text-lg italic text-ivory-100/90">
            {hero.subtitle}
          </p>
        </div>

        <div className="mx-auto w-full max-w-xs pt-6">
          <Link
            href={hero.ctaLink || "/collection"}
            className="flex w-full items-center justify-center gap-3 rounded-[2px] border border-gold-400/85 bg-[#040d1a]/70 px-6 py-3.5 text-xs font-semibold tracking-[0.2em] text-gold-300 uppercase backdrop-blur-xs transition hover:bg-gold-400 hover:text-navy-950"
          >
            EXPLORE COLLECTION
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Desktop Foreground */}
      <div className="relative z-10 mx-auto hidden w-full max-w-7xl px-6 py-16 md:block lg:px-10">
        <div className="max-w-[440px] text-left lg:max-w-[480px] animate-fade-in-up">
          <h1 className="font-display text-5xl leading-[1.12] font-normal tracking-[0.06em] text-ivory-50 lg:text-[54px]">
            <span className="block">{hero.titleLine1}</span>
            <span className="block">{hero.titleLine2}</span>
            <span className="block text-gold-400">{hero.titleHighlight}</span>
          </h1>

          <p className="mt-4 font-serif text-2xl italic text-ivory-100/90">
            {hero.subtitle}
          </p>

          <div className="mt-8">
            <Link
              href={hero.ctaLink || "/collection"}
              className="group inline-flex items-center justify-center gap-3 rounded-[2px] bg-gold-400 px-7 py-3.5 text-xs font-semibold tracking-[0.2em] text-navy-950 uppercase shadow-lg shadow-black/40 transition-all hover:bg-gold-300"
            >
              {hero.ctaText}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
