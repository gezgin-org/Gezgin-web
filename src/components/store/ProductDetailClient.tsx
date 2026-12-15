"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Check,
  Droplets,
  IndianRupee,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";

interface ProductDetailClientProps {
  product: Product;
}

function formatInrNumber(amount: number): string {
  const num = Number(amount) || 0;
  return num.toLocaleString("en-IN", {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const { addToCart, openQuickOrder } = useCart();
  const gallery =
    product.gallery_urls && product.gallery_urls.length > 0
      ? product.gallery_urls
      : [product.image_url || "/images/razmir.jpg"];

  const [selectedImage, setSelectedImage] = useState(gallery[0]);
  const [quantity, setQuantity] = useState(1);
  const isOutOfStock = product.stock <= 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10 lg:py-16">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex items-center gap-2 text-xs tracking-[0.16em] text-ink-500 uppercase"
      >
        <Link href="/" className="hover:text-gold-600">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-gold-600">
          Shop
        </Link>
        <span>/</span>
        <span className="font-semibold text-navy-950">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left: Gallery */}
        <div className="space-y-4 lg:col-span-6">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm border border-ivory-300 bg-navy-950/5 shadow-lg">
            <Image
              src={selectedImage}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-all duration-500"
            />
            {product.compare_at_price &&
              product.compare_at_price > product.price && (
                <span className="absolute top-4 left-4 bg-navy-950/90 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-gold-300 uppercase">
                  Special Edition
                </span>
              )}
          </div>

          {gallery.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {gallery.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={cn(
                    "relative aspect-square overflow-hidden rounded-sm border-2 transition cursor-pointer",
                    selectedImage === img
                      ? "border-gold-500"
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

        {/* Right: Info & Actions */}
        <div className="flex flex-col lg:col-span-6">
          {product.category && (
            <Link
              href={`/shop?category=${product.category.slug}`}
              className="inline-block w-fit text-xs font-semibold tracking-[0.24em] text-gold-600 uppercase hover:underline"
            >
              {product.category.name}
            </Link>
          )}

          <h1 className="mt-2 font-display text-3xl font-medium tracking-[0.16em] text-ink-900 sm:text-5xl">
            {product.name}
          </h1>

          <p className="mt-2 font-serif text-xl italic text-ink-500 sm:text-2xl">
            {product.tagline}
          </p>

          {/* Price & Volume */}
          <div className="mt-6 flex flex-wrap items-baseline gap-4 border-y border-ivory-300 py-5">
            <span className="inline-flex items-center font-display text-3xl font-semibold text-navy-950">
              <IndianRupee className="h-6 w-6" />
              {formatInrNumber(product.price)}
            </span>
            {product.compare_at_price &&
              product.compare_at_price > product.price && (
                <span className="inline-flex items-center text-lg text-ink-500 line-through">
                  <IndianRupee className="h-4 w-4" />
                  {formatInrNumber(product.compare_at_price)}
                </span>
              )}
            <span className="ml-auto rounded-sm border border-gold-500/40 bg-ivory-200 px-3 py-1 text-xs font-semibold tracking-[0.18em] text-navy-950 uppercase">
              {product.volume} · {product.concentration}
            </span>
          </div>

          {/* Description */}
          <p className="mt-6 text-sm leading-relaxed text-ink-700 sm:text-base">
            {product.description}
          </p>

          {/* Stock status */}
          <div className="mt-5 flex items-center gap-2 text-xs font-medium tracking-[0.14em] uppercase">
            {isOutOfStock ? (
              <span className="text-red-600">Currently Out of Stock</span>
            ) : (
              <>
                <Check className="h-4 w-4 text-emerald-700" />
                <span className="text-emerald-800">
                  In Stock — Ready for Concierge Dispatch ({product.stock} left)
                </span>
              </>
            )}
          </div>

          {/* Quantity & CTAs */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="inline-flex h-12 items-center justify-between rounded-sm border border-navy-900/25 bg-ivory-50 sm:w-32">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-full w-10 items-center justify-center text-navy-950 hover:bg-ivory-200 cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="font-display text-sm font-semibold">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))
                }
                aria-label="Increase quantity"
                className="flex h-full w-10 items-center justify-center text-navy-950 hover:bg-ivory-200 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => addToCart(product, quantity)}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-sm border border-navy-950 bg-navy-950 px-6 text-xs font-semibold tracking-[0.2em] text-ivory-50 uppercase transition hover:bg-navy-800 disabled:opacity-45 cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4 text-gold-400" />
              Add to Cart
            </button>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => openQuickOrder(product, quantity)}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-sm bg-gold-400 px-6 text-xs font-semibold tracking-[0.2em] text-navy-950 uppercase transition hover:bg-gold-500 disabled:opacity-45 cursor-pointer"
            >
              Order Now
            </button>
          </div>

          {/* Olfactory Pyramid */}
          {(product.top_notes.length > 0 ||
            product.heart_notes.length > 0 ||
            product.base_notes.length > 0) && (
            <div className="mt-10 rounded-sm border border-ivory-300 bg-ivory-50 p-6">
              <div className="flex items-center gap-2">
                <Droplets className="h-4 w-4 text-gold-600" />
                <h2 className="font-display text-xs font-semibold tracking-[0.24em] text-ink-900 uppercase">
                  Olfactory Architecture
                </h2>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-600 uppercase">
                    Top Notes
                  </p>
                  <ul className="mt-2 space-y-1 font-serif text-base text-ink-700">
                    {product.top_notes.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-600 uppercase">
                    Heart Notes
                  </p>
                  <ul className="mt-2 space-y-1 font-serif text-base text-ink-700">
                    {product.heart_notes.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-600 uppercase">
                    Base Notes
                  </p>
                  <ul className="mt-2 space-y-1 font-serif text-base text-ink-700">
                    {product.base_notes.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Guarantees */}
          <div className="mt-6 grid grid-cols-2 gap-4 text-xs text-ink-500">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-gold-600" />
              <span>Complimentary luxury gift box</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-gold-600" />
              <span>Authentic GEZGIN Atelier batch</span>
            </div>
          </div>

          <Link
            href="/shop"
            className="mt-8 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-ink-500 uppercase transition hover:text-navy-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Shop
          </Link>
        </div>
      </div>
    </div>
  );
}
