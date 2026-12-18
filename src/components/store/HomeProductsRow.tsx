"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";
import type { Product } from "@/types";

interface HomeProductsRowProps {
  products: Product[];
}

export function HomeProductsRow({ products }: HomeProductsRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  function scrollByAmount(direction: "left" | "right") {
    if (!scrollRef.current) return;
    const distance = direction === "left" ? -340 : 340;
    scrollRef.current.scrollBy({ left: distance, behavior: "smooth" });
  }

  return (
    <div className="relative">
      {/* Desktop X-Axis Navigation Arrows */}
      <div className="mb-5 hidden items-center justify-end gap-2 md:flex">
        <button
          type="button"
          onClick={() => scrollByAmount("left")}
          aria-label="Scroll products left"
          className="flex h-9 w-9 items-center justify-center rounded-md border border-[#E5DDD0] bg-white text-[#2A2622] shadow-xs transition hover:border-gold-500 hover:bg-navy-950 hover:text-gold-300 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => scrollByAmount("right")}
          aria-label="Scroll products right"
          className="flex h-9 w-9 items-center justify-center rounded-md border border-[#E5DDD0] bg-white text-[#2A2622] shadow-xs transition hover:border-gold-500 hover:bg-navy-950 hover:text-gold-300 cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Mobile: 2 cards in a row | Desktop: Single X-Axis Row (scrollbar hidden) */}
      <div
        ref={scrollRef}
        className="no-scrollbar grid grid-cols-2 gap-3 sm:gap-5 md:flex md:flex-nowrap md:gap-6 md:overflow-x-auto md:pb-2 md:snap-x md:snap-mandatory"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="md:w-[295px] md:shrink-0 md:snap-start lg:w-[310px]"
          >
            <ProductCard product={product} variant="signature" className="h-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
