"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import {
  buildWhatsAppOrderUrl,
  calculateCharityAmount,
  formatPrice,
} from "@/lib/utils";
import type { CharityContent, ContactSettings } from "@/types";

export function CartDrawer({
  contact,
  charity,
}: {
  contact: ContactSettings;
  charity?: CharityContent;
}) {
  const {
    items,
    subtotal,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  useEffect(() => {
    if (!isCartOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  function handleOrderNow() {
    if (items.length === 0) return;

    const url = buildWhatsAppOrderUrl({
      whatsappNumber: contact.whatsappNumber,
      items,
      currency: contact.currencySymbol,
      charityPercentage: charity?.enabled ? charity.percentage : 0,
    });

    toast.success("Opening WhatsApp with your selected fragrances...");
    window.open(url, "_blank", "noopener,noreferrer");
    clearCart();
    closeCart();
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-navy-950/75 backdrop-blur-sm"
        onClick={closeCart}
      />

      <aside
        aria-label="Shopping bag"
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-gold-400/20 bg-navy-950 text-ivory-50 shadow-2xl animate-slide-in-right"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gold-400/15 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-gold-400" />
            <h2 className="font-display text-base tracking-[0.2em] uppercase">
              Your Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close bag"
            className="rounded-sm p-1.5 text-ivory-200/70 transition hover:bg-white/10 hover:text-gold-300 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-gold-400/20 bg-white/5 text-gold-300/70">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="mt-5 font-display text-sm tracking-[0.18em] uppercase">
                Your bag is empty
              </p>
              <p className="mt-2 font-serif text-base italic text-ivory-200/65">
                Discover our signature luxury fragrances.
              </p>
              <Link
                href="/shop"
                onClick={closeCart}
                className="mt-6 inline-flex items-center gap-2 rounded-sm bg-gold-400 px-6 py-3 text-xs font-semibold tracking-[0.16em] text-navy-950 uppercase transition hover:bg-gold-500"
              >
                Shop Fragrances
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="flex gap-4 border-b border-gold-400/10 pb-5"
                >
                  <Link
                    href={`/shop/${item.slug}`}
                    onClick={closeCart}
                    className="relative h-24 w-20 shrink-0 overflow-hidden rounded-sm border border-gold-400/15 bg-navy-900"
                  >
                    <Image
                      src={item.image_url || "/images/razmir.jpg"}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/shop/${item.slug}`}
                          onClick={closeCart}
                          className="font-display text-sm tracking-[0.14em] text-ivory-50 hover:text-gold-300"
                        >
                          {item.name}
                        </Link>
                        <p className="text-[11px] tracking-[0.14em] text-ivory-200/55 uppercase">
                          {item.volume}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        aria-label={`Remove ${item.name}`}
                        className="text-ivory-200/45 transition hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center rounded-sm border border-gold-400/25">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="px-2.5 py-1 text-ivory-200 hover:bg-white/10 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-8 text-center text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="px-2.5 py-1 text-ivory-200 hover:bg-white/10 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="font-display text-sm font-medium text-gold-300">
                        {formatPrice(
                          item.price * item.quantity,
                          contact.currencySymbol
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="space-y-4 border-t border-gold-400/15 bg-navy-900/70 px-6 py-5">
            <div className="flex items-center justify-between">
              <span className="text-xs tracking-[0.18em] text-ivory-200/70 uppercase">
                Subtotal
              </span>
              <span className="font-display text-lg font-semibold text-gold-300">
                {formatPrice(subtotal, contact.currencySymbol)}
              </span>
            </div>

            {charity?.enabled && charity.percentage > 0 && (
              <div className="rounded-sm border border-gold-400/20 bg-gold-400/10 px-3 py-2 text-xs text-ivory-100/90">
                Your order contributes{" "}
                <strong className="text-gold-300">
                  {formatPrice(
                    calculateCharityAmount(subtotal, charity.percentage),
                    contact.currencySymbol
                  )}
                </strong>{" "}
                ({charity.percentage}%) to charity — at no extra cost.
              </div>
            )}

            <button
              type="button"
              onClick={handleOrderNow}
              className="flex w-full items-center justify-center gap-2 rounded-sm bg-gold-400 px-5 py-3.5 text-xs font-semibold tracking-[0.2em] text-navy-950 uppercase transition hover:bg-gold-500 cursor-pointer"
            >
              Order Now
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
