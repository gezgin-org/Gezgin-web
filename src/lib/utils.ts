import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { CartItem } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount: number, currency = "₹"): string {
  const num = Number(amount) || 0;
  const symbol = currency === "$" || !currency ? "₹" : currency;
  return `${symbol}${num.toLocaleString("en-IN", {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildWhatsAppOrderUrl(params: {
  whatsappNumber: string;
  items: CartItem[];
  currency?: string;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  customerNotes?: string;
  orderNumber?: string;
}): string {
  const {
    whatsappNumber,
    items,
    currency = "₹",
    customerName,
    customerPhone,
    customerAddress,
    customerNotes,
    orderNumber,
  } = params;

  const cleanNumber = whatsappNumber.replace(/[^\d]/g, "") || "919876543210";
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const lines: string[] = [
    "✨ *GEZGIN — Essence of Elegance*",
    orderNumber ? `Order Ref: *${orderNumber}*` : "New Fragrance Order Request",
    "",
    "*Selected Fragrances:*",
    ...items.map(
      (item, idx) =>
        `${idx + 1}. *${item.name}* (${item.volume}) × ${item.quantity} — ${formatPrice(
          item.price * item.quantity,
          currency
        )}`
    ),
    "",
    `*Total:* ${formatPrice(subtotal, currency)}`,
  ];

  if (customerName || customerPhone || customerAddress || customerNotes) {
    lines.push("", "*Delivery Details:*");
    if (customerName) lines.push(`Name: ${customerName}`);
    if (customerPhone) lines.push(`Phone: ${customerPhone}`);
    if (customerAddress) lines.push(`Address: ${customerAddress}`);
    if (customerNotes) lines.push(`Notes: ${customerNotes}`);
  }

  lines.push("", "Please confirm availability and delivery timeline. Thank you!");

  const encoded = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${cleanNumber}?text=${encoded}`;
}

export function buildSingleProductWhatsAppUrl(params: {
  whatsappNumber: string;
  name: string;
  volume: string;
  price: number;
  currency?: string;
}): string {
  const { whatsappNumber, name, volume, price, currency = "₹" } = params;
  const cleanNumber = whatsappNumber.replace(/[^\d]/g, "") || "919876543210";

  const message = [
    "Hi GEZGIN! I'm interested in ordering:",
    "",
    `Product: ${name}`,
    `Size: ${volume}`,
    `Price: ${formatPrice(price, currency)}`,
    "",
    "Please share the ordering and delivery details.",
  ].join("\n");

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
