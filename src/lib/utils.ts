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

export const DEFAULT_WHATSAPP_NUMBER = "919072777731";

export function resolveWhatsAppNumber(number?: string | null): string {
  const digits = (number || "").replace(/[^\d]/g, "");
  if (!digits) return DEFAULT_WHATSAPP_NUMBER;
  // Auto-prepend India country code (91) if a 10-digit mobile number is entered
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function calculateCharityAmount(
  amount: number,
  percentage = 10
): number {
  const pct = Math.max(0, Math.min(100, Number(percentage) || 0));
  return Math.round(((Number(amount) || 0) * pct) / 100);
}

export function buildWhatsAppOrderUrl(params: {
  whatsappNumber?: string | null;
  items: CartItem[];
  currency?: string;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  customerNotes?: string;
  orderNumber?: string;
  charityPercentage?: number;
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
    charityPercentage,
  } = params;

  const cleanNumber = resolveWhatsAppNumber(whatsappNumber);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const charityContribution =
    charityPercentage && charityPercentage > 0
      ? calculateCharityAmount(subtotal, charityPercentage)
      : 0;

  const lines: string[] = [
    "*GEZGIN — Essence of Elegance*",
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

  if (charityContribution > 0) {
    lines.push(
      `Charity Share (${charityPercentage}%): ${formatPrice(charityContribution, currency)} (included at no extra cost)`
    );
  }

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
  whatsappNumber?: string | null;
  name: string;
  volume: string;
  price: number;
  currency?: string;
  charityPercentage?: number;
}): string {
  const {
    whatsappNumber,
    name,
    volume,
    price,
    currency = "₹",
    charityPercentage,
  } = params;
  const cleanNumber = resolveWhatsAppNumber(whatsappNumber);
  const charityContribution =
    charityPercentage && charityPercentage > 0
      ? calculateCharityAmount(price, charityPercentage)
      : 0;

  const lines = [
    "Hi GEZGIN! I'm interested in ordering:",
    "",
    `Product: ${name}`,
    `Size: ${volume}`,
    `Price: ${formatPrice(price, currency)}`,
  ];

  if (charityContribution > 0) {
    lines.push(
      `Charity Share (${charityPercentage}%): ${formatPrice(charityContribution, currency)} (included at no extra cost)`
    );
  }

  lines.push("", "Please share the ordering and delivery details.");

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
}
