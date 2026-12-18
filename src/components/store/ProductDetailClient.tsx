"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Droplets,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useSiteContent } from "@/hooks/useStoreData";
import { DEFAULT_SITE_CONTENT } from "@/lib/fallback-data";
import {
  buildSingleProductWhatsAppUrl,
  calculateCharityAmount,
  cn,
  formatPrice,
} from "@/lib/utils";
import type { Product, ProductVariant } from "@/types";

interface ProductDetailClientProps {
  product: Product;
  whatsappNumber?: string;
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

export function ProductDetailClient({
  product,
  whatsappNumber,
}: ProductDetailClientProps) {
  const { addToCartAnimated } = useCart();
  const { data: liveSiteContent } = useSiteContent();
  const siteContent = liveSiteContent ?? DEFAULT_SITE_CONTENT;
  const mainImageRef = useRef<HTMLDivElement>(null);

  const gallery =
    product.gallery_urls && product.gallery_urls.length > 0
      ? product.gallery_urls
      : [product.image_url || "/images/razmir.jpg"];

  const [selectedImage, setSelectedImage] = useState(gallery[0]);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<"desc" | "specs" | null>(
    null
  );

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
  const activePrice = Number(activeVariant.price);
  const activeCompare = activeVariant.compare_at_price
    ? Number(activeVariant.compare_at_price)
    : null;

  const isOutOfStock = product.stock <= 0;
  const hasDiscount = Boolean(activeCompare) && Number(activeCompare) > activePrice;
  const discountPercent = hasDiscount
    ? Math.round(((Number(activeCompare) - activePrice) / Number(activeCompare)) * 100)
    : 0;

  const activeWhatsAppNumber =
    siteContent?.contact?.whatsappNumber?.trim() ||
    whatsappNumber?.trim() ||
    "919072777731";

  const charityEnabled = Boolean(
    siteContent?.charity?.enabled && (siteContent?.charity?.percentage ?? 0) > 0
  );
  const charityPercentage = siteContent?.charity?.percentage ?? 10;
  const charityAmount = calculateCharityAmount(
    activePrice * quantity,
    charityPercentage
  );

  const whatsappUrl = buildSingleProductWhatsAppUrl({
    whatsappNumber: activeWhatsAppNumber,
    name: quantity > 1 ? `${product.name} (Qty: ${quantity})` : product.name,
    volume: activeVariant.volume,
    price: activePrice * quantity,
    currency: "₹",
    charityPercentage: charityEnabled ? charityPercentage : 0,
  });

  function toggleAccordion(tab: "desc" | "specs") {
    setOpenAccordion((prev) => (prev === tab ? null : tab));
  }

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pt-6 pb-12 sm:px-6 lg:px-10 lg:py-12">
        {/* Top Breadcrumb with Product Name */}
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-2 text-xs tracking-[0.16em] text-[#756E64] uppercase sm:mb-6"
        >
          <Link href="/" className="hover:text-[#A8823A]">
            Home
          </Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-[#A8823A]">
            Shop
          </Link>
          <span>/</span>
          <h1 className="font-display font-semibold tracking-[0.14em] text-[#17202A]">
            {product.name}
          </h1>
        </nav>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-12">
          {/* Left: Gallery */}
          <div className="space-y-3 lg:col-span-6">
            <div
              ref={mainImageRef}
              className="relative mx-auto aspect-[3/4] w-full max-w-md overflow-hidden rounded-xl border border-[#E5DDD0] bg-[#F3EDE3] shadow-sm lg:max-w-none"
            >
              <Image
                src={selectedImage}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center transition-all duration-500"
              />
              {hasDiscount && (
                <span className="absolute top-3 left-3 rounded-md bg-[#D9B66C] px-2.5 py-1 text-[10px] font-bold tracking-[0.14em] text-[#17202A] uppercase shadow-xs">
                  {discountPercent}% OFF
                </span>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
                {gallery.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    className={cn(
                      "relative aspect-square overflow-hidden rounded-lg border-2 bg-[#101D2A] transition cursor-pointer",
                      selectedImage === img
                        ? "border-[#D9B66C]"
                        : "border-transparent opacity-70 hover:opacity-100"
                    )}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} view ${idx + 1}`}
                      fill
                      sizes="120px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Price, Bottle Size, Quantity, Buy Actions & Collapsible Details */}
          <div className="flex flex-col lg:col-span-6">
            {/* Price + Discount + Bottle Size Card */}
            <div className="rounded-xl border border-[#E5DDD0] bg-[#FAF6F0] p-4 shadow-xs sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="text-3xl font-bold tracking-tight text-[#17202A] sm:text-4xl">
                    ₹{formatInrNumber(activePrice)}
                  </span>
                  {hasDiscount && activeCompare && (
                    <>
                      <span className="text-base text-[#837B70] line-through sm:text-lg">
                        ₹{formatInrNumber(activeCompare)}
                      </span>
                      <span className="rounded-md bg-[#DCEFD8] px-2 py-0.5 text-xs font-bold tracking-[0.04em] text-[#286323] uppercase">
                        {discountPercent}% OFF
                      </span>
                    </>
                  )}
                </div>

                {!hasMultipleVariants && (
                  <span className="rounded-lg border border-[#D9B66C]/50 bg-white px-3 py-1.5 text-xs font-semibold tracking-[0.14em] text-[#17202A] uppercase">
                    {activeVariant.volume}
                  </span>
                )}
              </div>

              {/* Dynamic Size Variant Selector */}
              {hasMultipleVariants && (
                <div className="mt-4 border-t border-[#E5DDD0] pt-4">
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-[#5C564E] uppercase">
                    Select Size
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {variants.map((v, idx) => {
                      const selected = idx === selectedVariantIdx;
                      return (
                        <button
                          key={`${v.volume}-${idx}`}
                          type="button"
                          onClick={() => setSelectedVariantIdx(idx)}
                          className={cn(
                            "rounded-lg px-4 py-2 text-xs font-semibold tracking-[0.12em] uppercase transition cursor-pointer",
                            selected
                              ? "border border-[#101D2A] bg-[#101D2A] text-[#E7CC94]"
                              : "border border-[#DDD4C6] bg-white text-[#2B2723] hover:border-[#C8A052]"
                          )}
                        >
                          {v.volume} · ₹{formatInrNumber(v.price)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Stock Status */}
              <div className="mt-3 flex items-center gap-2 text-xs font-medium">
                {isOutOfStock ? (
                  <span className="text-red-600">Currently Out of Stock</span>
                ) : (
                  <>
                    <Check className="h-4 w-4 text-emerald-700" />
                    <span className="text-emerald-800">
                      In Stock · Ready for Fast Dispatch
                    </span>
                  </>
                )}
              </div>

              {/* Subtle 10% Charity Contribution Line */}
              {charityEnabled && (
                <Link
                  href="/charity"
                  className="mt-3 block rounded-lg border border-[#D9B66C]/40 bg-white/80 px-3 py-2 text-xs text-[#3B3630] transition hover:border-[#C8A052]"
                >
                  <strong className="text-[#17202A]">
                    {formatPrice(charityAmount, "₹")} ({charityPercentage}%)
                  </strong>{" "}
                  from this order goes to charity — at no extra cost.
                </Link>
              )}

              {/* Quantity Selector */}
              <div className="mt-5 flex items-center justify-between gap-4 border-t border-[#E5DDD0] pt-4">
                <span className="text-xs font-semibold tracking-[0.16em] text-[#5C564E] uppercase">
                  Quantity
                </span>
                <div className="inline-flex h-11 items-center rounded-lg border border-[#DDD4C6] bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex h-full w-11 items-center justify-center text-[#17202A] hover:bg-[#F3EDE3] cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-10 text-center text-sm font-bold text-[#17202A]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) =>
                        Math.min(Math.max(1, product.stock), q + 1)
                      )
                    }
                    aria-label="Increase quantity"
                    className="flex h-full w-11 items-center justify-center text-[#17202A] hover:bg-[#F3EDE3] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Primary & Secondary Action Buttons — Generous touch height (48px+) */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {isOutOfStock ? (
                  <button
                    type="button"
                    disabled
                    className="flex h-12 w-full items-center justify-center rounded-lg bg-[#D9B66C]/50 px-5 text-xs font-bold tracking-[0.16em] text-[#17202A]/60 uppercase cursor-not-allowed"
                  >
                    Sold Out
                  </button>
                ) : (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-b from-[#E1BF73] to-[#C89C4B] px-5 text-xs font-bold tracking-[0.16em] text-[#17202A] uppercase shadow-sm transition hover:from-[#E8CA83] hover:to-[#D1A554] active:scale-[0.99]"
                  >
                    <WhatsAppIcon className="h-4 w-4 shrink-0" />
                    Order Now
                  </a>
                )}

                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={(e) =>
                    addToCartAnimated(
                      product,
                      quantity,
                      mainImageRef.current,
                      e.currentTarget,
                      activeVariant
                    )
                  }
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-[#101D2A] bg-[#101D2A] px-5 text-xs font-semibold tracking-[0.16em] text-[#F7F3EA] uppercase transition hover:bg-[#1B2F44] active:scale-[0.99] disabled:opacity-45 cursor-pointer"
                >
                  <ShoppingCart className="h-4 w-4 shrink-0 text-[#D9B66C]" />
                  Add to Cart
                </button>
              </div>

              {/* Trust Strip */}
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#E5DDD0] pt-4 text-[11px] text-[#5E5850] sm:text-xs">
                <div className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#A8823A]" />
                  <span>Luxury Gift Box</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#A8823A]" />
                  <span>100% Authentic Perfume</span>
                </div>
              </div>
            </div>

            {/* Collapsible Dropdowns for Description & Specifications */}
            <div className="mt-5 divide-y divide-[#E5DDD0] overflow-hidden rounded-xl border border-[#E5DDD0] bg-[#FAF6F0]">
              {/* Description Dropdown */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAccordion("desc")}
                  aria-expanded={openAccordion === "desc"}
                  className="flex w-full items-center justify-between px-4 py-3.5 text-left sm:px-5 cursor-pointer"
                >
                  <span className="font-display text-xs font-semibold tracking-[0.18em] text-[#17202A] uppercase">
                    Description
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-[#756E64] transition-transform duration-200",
                      openAccordion === "desc" && "rotate-180 text-[#A8823A]"
                    )}
                  />
                </button>
                {openAccordion === "desc" && (
                  <div className="px-4 pb-4 text-sm leading-relaxed text-[#4C4740] sm:px-5">
                    {product.description || "Small-batch crafted luxury perfume by GEZGIN."}
                  </div>
                )}
              </div>

              {/* Specifications & Fragrance Notes Dropdown */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAccordion("specs")}
                  aria-expanded={openAccordion === "specs"}
                  className="flex w-full items-center justify-between px-4 py-3.5 text-left sm:px-5 cursor-pointer"
                >
                  <span className="flex items-center gap-2 font-display text-xs font-semibold tracking-[0.18em] text-[#17202A] uppercase">
                    <Droplets className="h-3.5 w-3.5 text-[#A8823A]" />
                    Specifications &amp; Notes
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-[#756E64] transition-transform duration-200",
                      openAccordion === "specs" && "rotate-180 text-[#A8823A]"
                    )}
                  />
                </button>
                {openAccordion === "specs" && (
                  <div className="space-y-4 px-4 pb-5 text-sm text-[#4C4740] sm:px-5">
                    <div className="grid grid-cols-2 gap-3 rounded-lg bg-white/80 p-3 text-xs">
                      <div>
                        <span className="text-[#7D766C] uppercase">Volume</span>
                        <p className="mt-0.5 font-semibold text-[#17202A]">
                          {activeVariant.volume}
                        </p>
                      </div>
                      <div>
                        <span className="text-[#7D766C] uppercase">
                          Concentration
                        </span>
                        <p className="mt-0.5 font-semibold text-[#17202A]">
                          {product.concentration}
                        </p>
                      </div>
                    </div>

                    {(product.top_notes.length > 0 ||
                      product.heart_notes.length > 0 ||
                      product.base_notes.length > 0) && (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {product.top_notes.length > 0 && (
                          <div>
                            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#A8823A] uppercase">
                              Top Notes
                            </p>
                            <p className="mt-1 font-serif text-sm text-[#3D3934]">
                              {product.top_notes.join(", ")}
                            </p>
                          </div>
                        )}
                        {product.heart_notes.length > 0 && (
                          <div>
                            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#A8823A] uppercase">
                              Heart Notes
                            </p>
                            <p className="mt-1 font-serif text-sm text-[#3D3934]">
                              {product.heart_notes.join(", ")}
                            </p>
                          </div>
                        )}
                        {product.base_notes.length > 0 && (
                          <div>
                            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#A8823A] uppercase">
                              Base Notes
                            </p>
                            <p className="mt-1 font-serif text-sm text-[#3D3934]">
                              {product.base_notes.join(", ")}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* STICKY BOTTOM BAR ON MOBILE (Always easy to tap!) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E2D9CB] bg-[#FAF6F0]/95 px-3.5 py-3 shadow-[0_-6px_24px_rgba(16,29,42,0.14)] backdrop-blur-md lg:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={(e) =>
              addToCartAnimated(
                product,
                quantity,
                mainImageRef.current,
                e.currentTarget,
                activeVariant
              )
            }
            className="flex h-12 items-center justify-center gap-1.5 rounded-lg border border-[#101D2A] bg-white px-3 text-xs font-semibold tracking-[0.12em] text-[#17202A] uppercase active:scale-[0.99] disabled:opacity-45 cursor-pointer"
          >
            <ShoppingCart className="h-4 w-4 shrink-0" />
            Add to Cart
          </button>

          {isOutOfStock ? (
            <button
              type="button"
              disabled
              className="flex h-12 items-center justify-center rounded-lg bg-[#D9B66C]/50 px-3 text-xs font-bold tracking-[0.12em] text-[#17202A]/60 uppercase cursor-not-allowed"
            >
              Sold Out
            </button>
          ) : (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-b from-[#E1BF73] to-[#C89C4B] px-3 text-xs font-bold tracking-[0.12em] text-[#17202A] uppercase shadow-xs active:scale-[0.99]"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              Order Now
            </a>
          )}
        </div>
      </div>
    </>
  );
}
