"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";
import { ModernSelect } from "@/components/ui/ModernSelect";
import { ProductCardSkeleton } from "@/components/ui/Skeletons";
import { useCategories, useProducts } from "@/hooks/useStoreData";
import { cn } from "@/lib/utils";
import type { Category, Product } from "@/types";

interface ShopClientProps {
  initialProducts: Product[];
  initialCategories: Category[];
  initialCategorySlug?: string;
  whatsappNumber?: string;
}

type SortValue = "featured" | "price-asc" | "price-desc" | "name";

const SORT_OPTIONS: { value: SortValue; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name", label: "Name: A to Z" },
];

export function ShopClient({
  initialProducts,
  initialCategories,
  initialCategorySlug = "all",
  whatsappNumber,
}: ShopClientProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategorySlug);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortValue>("featured");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Lock background scroll when mobile bottom sheet is open
  useEffect(() => {
    if (!mobileFilterOpen) return;
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, [mobileFilterOpen]);

  const { data: prodData, isLoading } = useProducts(undefined, {
    products: initialProducts,
  });
  const { data: catData } = useCategories(false, {
    categories: initialCategories,
  });

  const products = prodData?.products ?? initialProducts;
  const categories = catData?.categories ?? initialCategories;

  const activeFilterCount =
    (selectedCategory !== "all" ? 1 : 0) + (sortBy !== "featured" ? 1 : 0);

  const selectedCategoryName =
    categories.find((c) => c.slug === selectedCategory)?.name || null;

  const filtered = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== "all") {
      list = list.filter(
        (p) =>
          p.category?.slug === selectedCategory ||
          p.category_id === selectedCategory
      );
    }

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.top_notes.some((n) => n.toLowerCase().includes(q)) ||
          p.heart_notes.some((n) => n.toLowerCase().includes(q)) ||
          p.base_notes.some((n) => n.toLowerCase().includes(q))
      );
    }

    if (sortBy === "price-asc") {
      list.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === "name") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      list.sort(
        (a, b) =>
          Number(b.is_featured) - Number(a.is_featured) ||
          (a.sort_order ?? 0) - (b.sort_order ?? 0)
      );
    }

    return list;
  }, [products, selectedCategory, search, sortBy]);

  function resetFilters() {
    setSelectedCategory("all");
    setSortBy("featured");
    setSearch("");
  }

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-10 lg:px-10">
      {/* MOBILE TOOLBAR: Search Bar + Small Filter Button on the Right */}
      <div className="flex items-center gap-2.5 md:hidden">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7A7368]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search fragrances..."
            className="h-11 w-full rounded-xl border border-[#E2D9CB] bg-white pr-9 pl-10 text-sm text-[#17202A] shadow-xs placeholder:text-[#8E867B] focus:border-[#C8A052] focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-[#7A7368] hover:bg-[#EFE9DF] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileFilterOpen(true)}
          aria-label="Open filters"
          className={cn(
            "relative flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold tracking-[0.1em] uppercase shadow-xs transition cursor-pointer",
            activeFilterCount > 0
              ? "border-[#101D2A] bg-[#101D2A] text-[#E7CC94]"
              : "border-[#E2D9CB] bg-white text-[#17202A] hover:border-[#C8A052]"
          )}
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>Filter</span>
          {activeFilterCount > 0 && (
            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D9B66C] px-1 text-[10px] font-bold text-[#101D2A]">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* DESKTOP & TABLET MODERN STRUCTURED TOOLBAR: Big Search (Left) + Category Dropdown & Sort Dropdown (Right) */}
      <div className="hidden rounded-2xl border border-[#E5DDD0] bg-[#FAF6F0] p-3.5 shadow-xs md:block">
        <div className="flex items-center gap-3">
          {/* Left: Big Search Box */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#7A7368]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search fragrances by name, collection, or notes..."
              className="w-full rounded-lg border border-[#DDD4C6] bg-white py-2.5 pr-9 pl-11 text-sm text-[#17202A] placeholder:text-[#8E867B] focus:border-[#C8A052] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-[#7A7368] hover:bg-[#EFE9DF] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Right: Category Modern Dropdown + Featured/Sort Modern Dropdown */}
          <div className="flex shrink-0 items-center gap-3">
            <ModernSelect
              value={selectedCategory}
              onChange={setSelectedCategory}
              options={[
                { value: "all", label: "All Categories" },
                ...categories.map((cat) => ({
                  value: cat.slug,
                  label: cat.name,
                })),
              ]}
              theme="light"
              align="right"
              className="w-52"
            />

            <ModernSelect
              value={sortBy}
              onChange={(v) => setSortBy(v as SortValue)}
              options={SORT_OPTIONS}
              theme="light"
              align="right"
              className="w-48"
            />
          </div>
        </div>
      </div>

      {/* Results Summary & Active Filter Chips */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 sm:mt-5">
        <p className="text-[11px] font-medium tracking-[0.16em] text-[#756E64] uppercase sm:text-xs">
          Showing <span className="font-semibold text-[#17202A]">{filtered.length}</span>{" "}
          {filtered.length === 1 ? "fragrance" : "fragrances"}
        </p>

        {(selectedCategory !== "all" || sortBy !== "featured" || search.trim()) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {selectedCategoryName && (
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className="inline-flex items-center gap-1 rounded-full border border-[#D9B66C]/60 bg-[#F7F3EA] px-2.5 py-1 text-[11px] font-medium text-[#17202A] hover:bg-[#EFE7D8] cursor-pointer"
              >
                {selectedCategoryName}
                <X className="h-3 w-3" />
              </button>
            )}
            <button
              type="button"
              onClick={resetFilters}
              className="text-[11px] font-semibold tracking-[0.12em] text-[#A8823A] uppercase hover:underline cursor-pointer"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Product Grid: 2 cols on mobile & tablet, 4 cols on desktop */}
      {isLoading ? (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {Array.from({ length: 8 }).map((_, idx) => (
            <ProductCardSkeleton key={idx} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="my-14 rounded-2xl border border-[#E5DDD0] bg-[#FAF6F0] p-10 text-center">
          <p className="font-display text-lg tracking-[0.16em] text-[#17202A] uppercase">
            No Fragrances Found
          </p>
          <p className="mt-2 font-serif text-base italic text-[#6F6960]">
            Try clearing your search or selecting another category.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 rounded-lg bg-[#101D2A] px-6 py-2.5 text-xs font-semibold tracking-[0.16em] text-[#E7CC94] uppercase transition hover:bg-[#1A2D40] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-7 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              whatsappNumber={whatsappNumber}
            />
          ))}
        </div>
      )}

      {/* MOBILE BOTTOM SHEET FILTER DRAWER */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end md:hidden overscroll-none">
          <div
            className="fixed inset-0 touch-none bg-[#040D1A]/75 backdrop-blur-xs"
            onClick={() => setMobileFilterOpen(false)}
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filter and sort fragrances"
            className="relative z-10 flex max-h-[82vh] flex-col rounded-t-3xl border-t border-[#D9B66C]/35 bg-[#FAF6F0] text-[#17202A] shadow-2xl animate-fade-in-up"
          >
            {/* Drag Handle */}
            <div className="flex justify-center pt-3 pb-1">
              <span className="h-1.5 w-11 rounded-full bg-[#D7CFC2]" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E5DDD0] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#A8823A]" />
                <h2 className="font-display text-base font-medium tracking-[0.16em] uppercase">
                  Filter &amp; Sort
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
                className="rounded-full p-1.5 text-[#6F6960] hover:bg-[#EFE9DF] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
              {/* Categories */}
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] text-[#756E64] uppercase">
                  Category
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("all")}
                    className={cn(
                      "rounded-xl px-3.5 py-2 text-xs font-semibold tracking-[0.12em] uppercase transition cursor-pointer",
                      selectedCategory === "all"
                        ? "bg-[#101D2A] text-[#E7CC94]"
                        : "border border-[#DDD4C6] bg-white text-[#2B2723]"
                    )}
                  >
                    All Perfumes
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.slug)}
                      className={cn(
                        "rounded-xl px-3.5 py-2 text-xs font-semibold tracking-[0.12em] uppercase transition cursor-pointer",
                        selectedCategory === cat.slug
                          ? "bg-[#101D2A] text-[#E7CC94]"
                          : "border border-[#DDD4C6] bg-white text-[#2B2723]"
                      )}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort By */}
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] text-[#756E64] uppercase">
                  Sort By
                </p>
                <div className="mt-3 space-y-2">
                  {SORT_OPTIONS.map((opt) => {
                    const active = sortBy === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setSortBy(opt.value)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition cursor-pointer",
                          active
                            ? "border-[#101D2A] bg-[#101D2A] text-[#F7F3EA]"
                            : "border-[#E5DDD0] bg-white text-[#2B2723]"
                        )}
                      >
                        <span>{opt.label}</span>
                        {active && <Check className="h-4 w-4 text-[#D9B66C]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Sticky Footer */}
            <div className="flex items-center gap-3 border-t border-[#E5DDD0] bg-white px-5 py-4">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("all");
                  setSortBy("featured");
                }}
                className="h-11 rounded-xl border border-[#DDD4C6] px-5 text-xs font-semibold tracking-[0.14em] text-[#2B2723] uppercase cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="h-11 flex-1 rounded-xl bg-gradient-to-b from-[#E1BF73] to-[#C89C4B] text-xs font-bold tracking-[0.16em] text-[#17202A] uppercase shadow-xs cursor-pointer"
              >
                Show {filtered.length} {filtered.length === 1 ? "Fragrance" : "Fragrances"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
