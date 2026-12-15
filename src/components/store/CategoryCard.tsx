import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Category } from "@/types";

interface CategoryCardProps {
  category: Category;
  productCount?: number;
}

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link
      href={`/shop?category=${category.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-sm border border-ivory-300/90 bg-[#EFEAE0] transition-all duration-300 hover:border-gold-500/70 hover:shadow-xl hover:shadow-navy-950/10"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-navy-950">
        <Image
          src={category.image_url || "/images/hero-trio.jpg"}
          alt={category.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/15 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 p-4 text-ivory-50 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-medium tracking-[0.16em] text-ivory-50 uppercase sm:text-xl">
              {category.name}
            </h3>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gold-400/50 text-gold-300 transition group-hover:translate-x-0.5 group-hover:bg-gold-400 group-hover:text-navy-950 sm:h-8 sm:w-8">
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
