"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useCart } from "@/context/CartContext";
import { useProducts } from "@/hooks/useStoreData";
import { formatPrice } from "@/lib/utils";

export function SearchModal({ currency = "₹" }: { currency?: string }) {
  const { isSearchOpen, closeSearch } = useCart();
  const [query, setQuery] = useState("");
  const { data } = useProducts();

  const results = useMemo(() => {
    const list = data?.products ?? [];
    const q = query.trim().toLowerCase();
    if (!q) return list.slice(0, 4);
    return list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.top_notes.some((n) => n.toLowerCase().includes(q)) ||
        p.heart_notes.some((n) => n.toLowerCase().includes(q)) ||
        p.base_notes.some((n) => n.toLowerCase().includes(q))
    );
  }, [data?.products, query]);

  return (
    <Modal
      open={isSearchOpen}
      onClose={closeSearch}
      title="Search Fragrances"
      maxWidthClass="max-w-xl"
      theme="dark"
    >
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gold-400" />
        <input
          type="text"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by fragrance name or note (e.g. Razmir, Oud, Saffron)..."
          className="w-full rounded-sm border border-gold-400/25 bg-navy-950 py-3 pr-4 pl-10 text-sm text-ivory-50 placeholder:text-ivory-200/40 focus:border-gold-400 focus:outline-none"
        />
      </div>

      <div className="mt-5 space-y-2.5">
        {results.length === 0 ? (
          <p className="py-8 text-center font-serif text-base italic text-ivory-200/60">
            No fragrances matched &ldquo;{query}&rdquo;.
          </p>
        ) : (
          results.map((product) => (
            <Link
              key={product.id}
              href={`/shop/${product.slug}`}
              onClick={closeSearch}
              className="flex items-center gap-4 rounded-sm border border-transparent bg-white/5 p-3 transition hover:border-gold-400/30 hover:bg-white/10"
            >
              <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-sm">
                <Image
                  src={product.image_url || "/images/razmir.jpg"}
                  alt={product.name}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display text-sm tracking-[0.14em] text-ivory-50">
                  {product.name}
                </p>
                <p className="truncate font-serif text-sm italic text-ivory-200/65">
                  {product.tagline}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-display text-sm text-gold-300">
                  {formatPrice(product.price, currency)}
                </span>
                <ArrowRight className="h-4 w-4 text-gold-400" />
              </div>
            </Link>
          ))
        )}
      </div>
    </Modal>
  );
}
