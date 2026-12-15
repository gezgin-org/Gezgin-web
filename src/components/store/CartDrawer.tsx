"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import { buildWhatsAppOrderUrl, formatPrice } from "@/lib/utils";
import type { ContactSettings } from "@/types";

export function CartDrawer({ contact }: { contact: ContactSettings }) {
  const {
    items,
    subtotal,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerNotes, setCustomerNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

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

  async function handleOrderNow(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (items.length === 0) return;

    if (!showCheckoutForm) {
      setShowCheckoutForm(true);
      return;
    }

    if (!customerName.trim() || !customerPhone.trim()) {
      toast.error("Please enter your name and phone number to continue.");
      return;
    }

    setSubmitting(true);
    let orderNumber: string | undefined;

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName.trim(),
          customer_phone: customerPhone.trim(),
          customer_address: customerAddress.trim() || null,
          customer_notes: customerNotes.trim() || null,
          items,
          subtotal,
          currency: contact.currencySymbol,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        orderNumber = json.order?.order_number;
      }
    } catch {
      // Proceed cleanly even if offline / DB not yet connected
    }

    const url = buildWhatsAppOrderUrl({
      whatsappNumber: contact.whatsappNumber,
      items,
      currency: contact.currencySymbol,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim(),
      customerNotes: customerNotes.trim(),
      orderNumber,
    });

    setSubmitting(false);
    toast.success("Opening your order confirmation...");
    window.open(url, "_blank", "noopener,noreferrer");
    clearCart();
    setShowCheckoutForm(false);
    setCustomerName("");
    setCustomerPhone("");
    setCustomerAddress("");
    setCustomerNotes("");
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
                Discover our signature Extraits de Parfum.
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

              {/* Delivery Form */}
              {showCheckoutForm && (
                <form
                  id="cart-order-form"
                  onSubmit={handleOrderNow}
                  className="space-y-3 rounded-sm border border-gold-400/20 bg-navy-900/90 p-4 animate-fade-in-up"
                >
                  <p className="font-display text-xs tracking-[0.18em] text-gold-300 uppercase">
                    Delivery Details
                  </p>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full Name *"
                    className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-xs text-ivory-50 placeholder:text-ivory-200/40 focus:border-gold-400 focus:outline-none"
                  />
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Phone Number *"
                    className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-xs text-ivory-50 placeholder:text-ivory-200/40 focus:border-gold-400 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder="Delivery Address (City, Street)"
                    className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-xs text-ivory-50 placeholder:text-ivory-200/40 focus:border-gold-400 focus:outline-none"
                  />
                  <textarea
                    rows={2}
                    value={customerNotes}
                    onChange={(e) => setCustomerNotes(e.target.value)}
                    placeholder="Gift wrap or delivery notes (optional)"
                    className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-xs text-ivory-50 placeholder:text-ivory-200/40 focus:border-gold-400 focus:outline-none"
                  />
                </form>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-gold-400/15 bg-navy-900/70 px-6 py-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs tracking-[0.18em] text-ivory-200/70 uppercase">
                Subtotal
              </span>
              <span className="font-display text-lg font-semibold text-gold-300">
                {formatPrice(subtotal, contact.currencySymbol)}
              </span>
            </div>

            {showCheckoutForm ? (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowCheckoutForm(false)}
                  className="rounded-sm border border-gold-400/25 px-4 py-3 text-xs font-semibold tracking-[0.14em] text-ivory-100 uppercase hover:bg-white/5 cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="cart-order-form"
                  disabled={submitting}
                  className="flex flex-1 items-center justify-center gap-2 rounded-sm bg-gold-400 px-5 py-3 text-xs font-semibold tracking-[0.18em] text-navy-950 uppercase transition hover:bg-gold-500 disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Confirming...
                    </>
                  ) : (
                    <>
                      Order Now
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleOrderNow()}
                className="flex w-full items-center justify-center gap-2 rounded-sm bg-gold-400 px-5 py-3.5 text-xs font-semibold tracking-[0.2em] text-navy-950 uppercase transition hover:bg-gold-500 cursor-pointer"
              >
                Order Now
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
