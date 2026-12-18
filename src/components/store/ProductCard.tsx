"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import { useSiteContent } from "@/hooks/useStoreData";
import { DEFAULT_SITE_CONTENT } from "@/lib/fallback-data";
import { buildSingleProductWhatsAppUrl, cn } from "@/lib/utils";
import type { Product, ProductVariant } from "@/types";

interface ProductCardProps {
  product: Product;
  variant?: "signature" | "grid";
  whatsappNumber?: string;
  className?: string;
}

function formatInrNumber(amount: number): string {
  const num = Number(amount) || 0;
  return num.toLocaleString("en-IN", {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.05 0C5.5 0 .16 5.33.16 11.89c0 2.1.55 4.15 1.6 5.95L0 24l6.33-1.66a11.87 11.87 0 0 0 5.72 1.46h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.17-3.43-8.42ZM12.06 21.8h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.76.99 1-3.66-.24-.38a9.86 9.86 0 0 1-1.51-5.27c0-5.45 4.44-9.89 9.91-9.89 2.65 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.46-4.44 9.9-9.89 9.9Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

export function ProductCard({
  product,
  whatsappNumber,
  className,
}: ProductCardProps) {
  const { addToCartAnimated } = useCart();
  const { data: liveSiteContent } = useSiteContent();
  const siteContent = liveSiteContent ?? DEFAULT_SITE_CONTENT;
  const [wishlisted, setWishlisted] = useState(false);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const imageRef = useRef<HTMLAnchorElement>(null);

  const variants: ProductVariant[] = useMemo(() => {
    if (Array.isArray(product.variants) && product.variants.length > 0) {
      return product.variants;
    }
    return [
      {
        volume: product.volume,
        price: Number(product.price),
        compare_at_price: product.compare_at_price,
      },
    ];
  }, [product]);

  const activeVariant = variants[selectedVariantIdx] || variants[0];
  const hasMultipleVariants = variants.length > 1;

  const activeWhatsAppNumber =
    siteContent?.contact?.whatsappNumber?.trim() ||
    whatsappNumber?.trim() ||
    "919072777731";

  const isOutOfStock = product.stock <= 0;
  const activePrice = Number(activeVariant.price);
  const activeCompare = activeVariant.compare_at_price
    ? Number(activeVariant.compare_at_price)
    : null;
  const hasDiscount = Boolean(activeCompare) && Number(activeCompare) > activePrice;
  const discountPercent = hasDiscount
    ? Math.round(((Number(activeCompare) - activePrice) / Number(activeCompare)) * 100)
    : 0;

  const charityPercentage =
    siteContent?.charity?.enabled && (siteContent?.charity?.percentage ?? 0) > 0
      ? siteContent.charity.percentage
      : 0;

  const whatsappUrl = buildSingleProductWhatsAppUrl({
    whatsappNumber: activeWhatsAppNumber,
    name: product.name,
    volume: activeVariant.volume,
    price: activePrice,
    currency: "₹",
    charityPercentage,
  });

  function toggleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const next = !wishlisted;
    setWishlisted(next);
    if (next) {
      toast.success(`${product.name} saved to wishlist`);
    } else {
      toast.info(`${product.name} removed from wishlist`);
    }
  }

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl border border-[#E5DDD0] bg-[#F7F3EA] shadow-sm shadow-[#101D2A]/5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D9B66C]/80 hover:shadow-xl hover:shadow-[#101D2A]/12",
        className
      )}
    >
      {/* Product Image — Clean 3:4 edge-to-edge fill (1200 × 1600 px) */}
      <Link
        ref={imageRef}
        href={`/shop/${product.slug}`}
        className="relative block aspect-[3/4] w-full overflow-hidden rounded-t-xl bg-[#F3EDE3]"
      >
        <Image
          src={product.image_url || "/images/razmir.jpg"}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />

        {/* Badge */}
        {product.is_featured ? (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-md bg-[#D9B66C] px-2 py-1 text-[9px] font-bold tracking-[0.12em] text-[#17202A] uppercase shadow-sm sm:top-3 sm:left-3 sm:px-2.5 sm:text-[10px]">
            <Star className="h-2.5 w-2.5 fill-current sm:h-3 sm:w-3" />
            Bestseller
          </span>
        ) : hasDiscount ? (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-md border border-[#D9B66C]/50 bg-[#101D2A]/90 px-2 py-1 text-[9px] font-semibold tracking-[0.12em] text-[#E7CC94] uppercase shadow-sm backdrop-blur-xs sm:top-3 sm:left-3 sm:px-2.5 sm:text-[10px]">
            <Star className="h-2.5 w-2.5 fill-current sm:h-3 sm:w-3" />
            Special
          </span>
        ) : null}

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={toggleWishlist}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/85 text-[#17202A] shadow-xs backdrop-blur-xs transition hover:bg-white sm:top-3 sm:right-3 sm:h-8 sm:w-8 cursor-pointer"
        >
          <Heart
            className={cn(
              "h-4 w-4 transition sm:h-[18px] sm:w-[18px]",
              wishlisted
                ? "fill-[#C89C4B] text-[#C89C4B]"
                : "text-[#17202A]/75 hover:text-[#C89C4B]"
            )}
          />
        </button>

        {isOutOfStock && (
          <span className="absolute inset-0 flex items-center justify-center bg-[#101D2A]/70 text-[10px] font-semibold tracking-[0.2em] text-[#F7F3EA] uppercase sm:text-xs">
            Sold Out
          </span>
        )}
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-3 sm:p-5">
        <Link href={`/shop/${product.slug}`} className="block min-w-0">
          <h3 className="truncate font-display text-sm font-medium tracking-[0.08em] text-[#17202A] uppercase transition-colors group-hover:text-[#A8823A] sm:text-xl">
            {product.name}
          </h3>
        </Link>

        {/* Price + Discount Pill + Volume (or dynamic Size Variant Pills) */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 sm:mt-3">
          <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2">
            <span className="text-base font-bold tracking-tight text-[#17202A] sm:text-[22px]">
              ₹{formatInrNumber(activePrice)}
            </span>
            {hasDiscount && activeCompare && (
              <>
                <span className="text-[11px] text-[#837B70] line-through sm:text-sm">
                  ₹{formatInrNumber(activeCompare)}
                </span>
                <span className="rounded-md bg-[#DCEFD8] px-1.5 py-0.5 text-[9px] font-bold tracking-[0.04em] text-[#286323] uppercase sm:px-2 sm:text-[11px]">
                  {discountPercent}% OFF
                </span>
              </>
            )}
          </div>

          {!hasMultipleVariants && (
            <span className="text-[10px] font-medium tracking-[0.1em] text-[#756E64] uppercase sm:text-xs">
              {activeVariant.volume}
            </span>
          )}
        </div>

        {/* Dynamic Size Variant Switcher (when product has multiple sizes) */}
        {hasMultipleVariants && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {variants.map((v, idx) => {
              const selected = idx === selectedVariantIdx;
              return (
                <button
                  key={`${v.volume}-${idx}`}
                  type="button"
                  onClick={() => setSelectedVariantIdx(idx)}
                  className={cn(
                    "rounded-md px-2 py-1 text-[10px] font-semibold tracking-[0.08em] uppercase transition sm:px-2.5 sm:text-[11px] cursor-pointer",
                    selected
                      ? "bg-[#101D2A] text-[#E7CC94]"
                      : "border border-[#DDD4C6] bg-white text-[#4A443D] hover:border-[#C8A052]"
                  )}
                >
                  {v.volume}
                </button>
              );
            })}
          </div>
        )}

        {/* Two Action Buttons: ORDER NOW (WhatsApp) + ADD TO CART */}
        <div className="mt-auto flex flex-col gap-2 pt-3.5 sm:pt-4">
          {isOutOfStock ? (
            <button
              type="button"
              disabled
              className="flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#D9B66C]/50 px-3 text-[11px] font-bold tracking-[0.12em] text-[#17202A]/60 uppercase cursor-not-allowed sm:h-11 sm:text-xs"
            >
              Sold Out
            </button>
          ) : (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-to-b from-[#E1BF73] to-[#C89C4B] px-3 text-[11px] font-bold tracking-[0.12em] text-[#17202A] uppercase shadow-xs transition hover:from-[#E8CA83] hover:to-[#D1A554] active:scale-[0.99] sm:h-11 sm:gap-2 sm:text-xs"
            >
              <WhatsAppIcon className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
              Order Now
            </a>
          )}

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={(e) =>
              addToCartAnimated(
                product,
                1,
                imageRef.current,
                e.currentTarget,
                activeVariant
              )
            }
            className="flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-[#101D2A]/25 bg-white/75 px-3 text-[11px] font-semibold tracking-[0.12em] text-[#17202A] uppercase transition hover:border-[#101D2A] hover:bg-[#101D2A] hover:text-[#F7F3EA] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45 sm:h-11 sm:gap-2 sm:text-xs cursor-pointer"
          >
            <ShoppingCart className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" strokeWidth={1.9} />
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  );
}
