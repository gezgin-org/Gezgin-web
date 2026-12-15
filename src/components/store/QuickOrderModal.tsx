"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowRight, Loader2, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/Modal";
import { useCart } from "@/context/CartContext";
import { buildWhatsAppOrderUrl, formatPrice } from "@/lib/utils";
import type { ContactSettings } from "@/types";

export function QuickOrderModal({ contact }: { contact: ContactSettings }) {
  const { quickOrderItem, closeQuickOrder } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (quickOrderItem) {
      setQuantity(quickOrderItem.quantity || 1);
    }
  }, [quickOrderItem]);

  if (!quickOrderItem) return null;

  const total = quickOrderItem.price * quantity;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!quickOrderItem) return;
    if (!name.trim() || !phone.trim()) {
      toast.error("Please enter your name and phone number.");
      return;
    }

    setSubmitting(true);
    const item = { ...quickOrderItem, quantity };
    let orderNumber: string | undefined;

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: name.trim(),
          customer_phone: phone.trim(),
          customer_address: address.trim() || null,
          customer_notes: notes.trim() || null,
          items: [item],
          subtotal: total,
          currency: contact.currencySymbol,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        orderNumber = json.order?.order_number;
      }
    } catch {
      // Continue gracefully
    }

    const url = buildWhatsAppOrderUrl({
      whatsappNumber: contact.whatsappNumber,
      items: [item],
      currency: contact.currencySymbol,
      customerName: name.trim(),
      customerPhone: phone.trim(),
      customerAddress: address.trim(),
      customerNotes: notes.trim(),
      orderNumber,
    });

    setSubmitting(false);
    toast.success("Order ready — redirecting to concierge...");
    window.open(url, "_blank", "noopener,noreferrer");
    setName("");
    setPhone("");
    setAddress("");
    setNotes("");
    closeQuickOrder();
  }

  return (
    <Modal
      open={Boolean(quickOrderItem)}
      onClose={closeQuickOrder}
      title="Complete Your Order"
      description="Provide your delivery details and confirm directly with our concierge."
      maxWidthClass="max-w-lg"
      theme="dark"
    >
      <div className="mb-5 flex items-center gap-4 rounded-sm border border-gold-400/20 bg-navy-950/70 p-3.5">
        <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-sm">
          <Image
            src={quickOrderItem.image_url || "/images/razmir.jpg"}
            alt={quickOrderItem.name}
            fill
            sizes="64px"
            className="object-cover"
          />
        </div>
        <div className="flex-1">
          <p className="font-display text-base tracking-[0.14em] text-ivory-50">
            {quickOrderItem.name}
          </p>
          <p className="font-serif text-sm italic text-ivory-200/65">
            {quickOrderItem.tagline} · {quickOrderItem.volume}
          </p>
          <div className="mt-2 flex items-center justify-between">
            <div className="inline-flex items-center rounded-sm border border-gold-400/25">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-2 py-1 text-ivory-200 hover:bg-white/10 cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-8 text-center text-xs font-semibold">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="px-2 py-1 text-ivory-200 hover:bg-white/10 cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <span className="font-display text-base font-semibold text-gold-300">
              {formatPrice(total, contact.currencySymbol)}
            </span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] tracking-[0.14em] text-gold-300 uppercase">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3.5 py-2.5 text-sm text-ivory-50 placeholder:text-ivory-200/35 focus:border-gold-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] tracking-[0.14em] text-gold-300 uppercase">
              Phone Number *
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+90 555 ..."
              className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3.5 py-2.5 text-sm text-ivory-50 placeholder:text-ivory-200/35 focus:border-gold-400 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] tracking-[0.14em] text-gold-300 uppercase">
            Delivery Address
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Street, district, city"
            className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3.5 py-2.5 text-sm text-ivory-50 placeholder:text-ivory-200/35 focus:border-gold-400 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] tracking-[0.14em] text-gold-300 uppercase">
            Notes (Optional)
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Gift message or delivery preference"
            className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3.5 py-2.5 text-sm text-ivory-50 placeholder:text-ivory-200/35 focus:border-gold-400 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-sm bg-gold-400 px-5 py-3.5 text-xs font-semibold tracking-[0.2em] text-navy-950 uppercase transition hover:bg-gold-500 disabled:opacity-60 cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Preparing Order...
            </>
          ) : (
            <>
              Order Now · {formatPrice(total, contact.currencySymbol)}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </Modal>
  );
}
