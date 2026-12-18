"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Loader2,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { DeleteConfirmModal } from "@/components/ui/DeleteConfirmModal";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { Modal } from "@/components/ui/Modal";
import { ModernSelect } from "@/components/ui/ModernSelect";
import { AdminTableSkeleton } from "@/components/ui/Skeletons";
import { queryKeys, useCategories, useProducts } from "@/hooks/useStoreData";
import { formatPrice, slugify } from "@/lib/utils";
import type { Product, ProductVariant } from "@/types";

interface VariantDraft {
  volume: string;
  price: string;
  compare_at_price: string;
}

interface ProductFormState {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  category_id: string;
  variants: VariantDraft[];
  concentration: string;
  image_url: string;
  top_notes: string;
  heart_notes: string;
  base_notes: string;
  stock: string;
  sort_order: string;
  is_featured: boolean;
  is_active: boolean;
}

const EMPTY_FORM: ProductFormState = {
  name: "",
  slug: "",
  tagline: "",
  description: "",
  category_id: "",
  variants: [{ volume: "", price: "", compare_at_price: "" }],
  concentration: "Pure Perfume Oil",
  image_url: "",
  top_notes: "",
  heart_notes: "",
  base_notes: "",
  stock: "25",
  sort_order: "0",
  is_featured: false,
  is_active: true,
};

function splitNotes(str: string): string[] {
  return str
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseSizeNumber(volume: string, fallbackPrice: string): number {
  const match = volume.match(/(\d+(?:\.\d+)?)/);
  if (match) return parseFloat(match[1]);
  const price = parseFloat(fallbackPrice);
  return Number.isFinite(price) ? price : Number.MAX_SAFE_INTEGER;
}

export default function AdminProductsPage() {
  const queryClient = useQueryClient();
  const { data: prodData, isLoading } = useProducts({ admin: true });
  const { data: catData } = useCategories(true);

  const products = prodData?.products ?? [];
  const categories = catData?.categories ?? [];

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
    );
  }, [products, search]);

  const saveMutation = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const url = editing ? `/api/products/${editing.id}` : "/api/products";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save product");
      return json;
    },
    onSuccess: () => {
      toast.success(
        editing ? "Fragrance updated successfully" : "Fragrance created successfully"
      );
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setModalOpen(false);
      setEditing(null);
      setForm(EMPTY_FORM);
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to delete product");
      return json;
    },
    onSuccess: () => {
      toast.success("Fragrance deleted");
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setDeleteTarget(null);
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(p: Product) {
    setEditing(p);
    const loadedVariants: VariantDraft[] =
      Array.isArray(p.variants) && p.variants.length > 0
        ? p.variants.map((v: ProductVariant) => ({
            volume: v.volume,
            price: String(v.price),
            compare_at_price: v.compare_at_price
              ? String(v.compare_at_price)
              : "",
          }))
        : [
            {
              volume: p.volume || "",
              price: String(p.price ?? ""),
              compare_at_price: p.compare_at_price
                ? String(p.compare_at_price)
                : "",
            },
          ];

    setForm({
      name: p.name,
      slug: p.slug,
      tagline: p.tagline,
      description: p.description,
      category_id: p.category_id || "",
      variants: loadedVariants,
      concentration: p.concentration,
      image_url: p.image_url,
      top_notes: p.top_notes.join(", "),
      heart_notes: p.heart_notes.join(", "),
      base_notes: p.base_notes.join(", "),
      stock: String(p.stock),
      sort_order: String(p.sort_order ?? 0),
      is_featured: p.is_featured,
      is_active: p.is_active,
    });
    setModalOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanedVariants: ProductVariant[] = form.variants
      .filter((v) => v.volume.trim() && v.price.trim() !== "")
      .map((v) => ({
        volume: v.volume.trim(),
        price: Number(v.price) || 0,
        compare_at_price: v.compare_at_price ? Number(v.compare_at_price) : null,
      }));

    if (cleanedVariants.length === 0) {
      toast.error("Please add at least one size and selling price.");
      return;
    }

    if (!form.image_url.trim()) {
      toast.error("Please upload a product image.");
      return;
    }

    const primary = cleanedVariants[0];

    saveMutation.mutate({
      name: form.name.trim(),
      slug: form.slug.trim() || slugify(form.name),
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      category_id: form.category_id || null,
      price: primary.price,
      compare_at_price: primary.compare_at_price ?? null,
      volume: primary.volume,
      variants: cleanedVariants,
      concentration: form.concentration.trim() || "Pure Perfume Oil",
      image_url: form.image_url.trim(),
      gallery_urls: form.image_url.trim() ? [form.image_url.trim()] : [],
      top_notes: splitNotes(form.top_notes),
      heart_notes: splitNotes(form.heart_notes),
      base_notes: splitNotes(form.base_notes),
      stock: Number(form.stock) || 0,
      sort_order: Number(form.sort_order) || 0,
      is_featured: form.is_featured,
      is_active: form.is_active,
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.26em] text-gold-400 uppercase">
            Catalog
          </p>
          <h1 className="mt-1 font-display text-2xl tracking-[0.14em] text-ivory-50 uppercase">
            Products Management
          </h1>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-sm bg-gold-400 px-5 py-2.5 text-xs font-semibold tracking-[0.18em] text-navy-950 uppercase transition hover:bg-gold-300 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Fragrance
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gold-400/70" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search fragrances..."
          className="w-full rounded-sm border border-gold-400/20 bg-navy-950 py-2.5 pr-4 pl-10 text-sm text-ivory-50 placeholder:text-ivory-200/35 focus:border-gold-400 focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-sm border border-gold-400/20 bg-navy-950/85">
        {isLoading ? (
          <AdminTableSkeleton rows={5} />
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-ivory-200/60">
            No fragrances found. Click &ldquo;Add Fragrance&rdquo; to create your first product.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gold-400/15 bg-navy-950 text-[11px] font-semibold tracking-[0.18em] text-gold-300 uppercase">
                <tr>
                  <th className="px-5 py-3.5">Fragrance</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Stock</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gold-400/10">
                {filtered.map((product) => (
                  <tr key={product.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={product.image_url || "/images/razmir.jpg"}
                          alt={product.name}
                          className="h-12 w-10 rounded-sm border border-gold-400/20 object-cover"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-display font-medium tracking-[0.12em] text-ivory-50">
                              {product.name}
                            </p>
                            {product.is_featured && (
                              <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
                            )}
                          </div>
                          <p className="text-xs text-ivory-200/55">
                            {Array.isArray(product.variants) &&
                            product.variants.length > 0
                              ? product.variants.map((v) => v.volume).join(" · ")
                              : product.volume}
                            {product.tagline ? ` · ${product.tagline}` : ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-ivory-200/75">
                      {product.category?.name || "—"}
                    </td>
                    <td className="px-5 py-3.5 font-display font-semibold text-gold-300">
                      {formatPrice(product.price)}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-ivory-200/80">
                      {product.stock}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-block rounded-sm px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.14em] uppercase ${product.is_active
                            ? "bg-emerald-500/15 text-emerald-300 border border-emerald-400/30"
                            : "bg-white/10 text-ivory-200/60"
                          }`}
                      >
                        {product.is_active ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          className="rounded-sm border border-gold-400/25 p-2 text-gold-300 transition hover:bg-gold-400 hover:text-navy-950 cursor-pointer"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          className="rounded-sm border border-red-400/25 p-2 text-red-400 transition hover:bg-red-600 hover:text-white cursor-pointer"
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : "Add New Fragrance"}
        maxWidthClass="max-w-2xl"
        theme="dark"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    name: e.target.value,
                    slug: editing ? f.slug : slugify(e.target.value),
                  }))
                }
                placeholder="e.g. RAZMIR"
                className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                Slug
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                placeholder="razmir"
                className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                Tagline
              </label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) =>
                  setForm((f) => ({ ...f, tagline: e.target.value }))
                }
                placeholder="The bold expression."
                className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
              />
            </div>

            <div>
              <ModernSelect
                label="Category"
                value={form.category_id}
                onChange={(val) =>
                  setForm((f) => ({ ...f, category_id: val }))
                }
                options={[
                  { value: "", label: "No Category" },
                  ...categories.map((c) => ({ value: c.id, label: c.name })),
                ]}
                theme="dark"
              />
            </div>
          </div>

          {/* Unified Sizes & Pricing Table (Amazon / Flipkart / Shopify style) */}
          <div className="space-y-3 rounded-sm border border-gold-400/25 bg-navy-950/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] text-gold-300 uppercase">
                  Sizes &amp; Pricing *
                </p>
                <p className="text-[11px] text-ivory-200/55">
                  Enter any bottle size (e.g. 30 ML, 50 ML, 100 ML). Add multiple rows for size options — price updates dynamically.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {form.variants.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        variants: [...f.variants].sort(
                          (a, b) =>
                            parseSizeNumber(a.volume, a.price) -
                            parseSizeNumber(b.volume, b.price)
                        ),
                      }))
                    }
                    className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-gold-400/25 px-2.5 py-1.5 text-[11px] font-medium tracking-[0.1em] text-ivory-200/85 uppercase transition hover:border-gold-400 hover:text-gold-300 cursor-pointer"
                  >
                    <ArrowUpDown className="h-3.5 w-3.5" />
                    Small → Large
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      variants: [
                        ...f.variants,
                        { volume: "", price: "", compare_at_price: "" },
                      ],
                    }))
                  }
                  className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-gold-400/40 bg-gold-400/10 px-3 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-gold-300 uppercase transition hover:bg-gold-400 hover:text-navy-950 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Size
                </button>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-2 text-[10px] font-semibold tracking-[0.14em] text-ivory-200/50 uppercase">
              <span className="col-span-4">Size / Volume *</span>
              <span className="col-span-3">Price (₹) *</span>
              <span className="col-span-3">Original MRP (₹)</span>
              <span className="col-span-2 text-right">Order</span>
            </div>

            <div className="space-y-2">
              {form.variants.map((v, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 items-center gap-2"
                >
                  <div className="relative col-span-4">
                    <input
                      type="text"
                      required
                      value={v.volume}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          variants: f.variants.map((row, i) =>
                            i === idx ? { ...row, volume: e.target.value } : row
                          ),
                        }))
                      }
                      placeholder="e.g. 50 ML, 100 ML"
                      className="w-full rounded-sm border border-gold-400/20 bg-navy-900 px-2.5 py-2 text-xs text-ivory-50 placeholder:text-ivory-200/35 focus:border-gold-400 focus:outline-none"
                    />
                    {idx === 0 && form.variants.length > 1 && (
                      <span className="pointer-events-none absolute top-1/2 right-1.5 -translate-y-1/2 rounded bg-gold-400/15 px-1.5 py-0.5 text-[9px] font-semibold tracking-[0.08em] text-gold-300 uppercase">
                        Default
                      </span>
                    )}
                  </div>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={v.price}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        variants: f.variants.map((row, i) =>
                          i === idx ? { ...row, price: e.target.value } : row
                        ),
                      }))
                    }
                    placeholder="2499"
                    className="col-span-3 rounded-sm border border-gold-400/20 bg-navy-900 px-2.5 py-2 text-xs text-ivory-50 placeholder:text-ivory-200/35 focus:border-gold-400 focus:outline-none"
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={v.compare_at_price}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        variants: f.variants.map((row, i) =>
                          i === idx
                            ? { ...row, compare_at_price: e.target.value }
                            : row
                        ),
                      }))
                    }
                    placeholder="Optional MRP"
                    className="col-span-3 rounded-sm border border-gold-400/20 bg-navy-900 px-2.5 py-2 text-xs text-ivory-50 placeholder:text-ivory-200/35 focus:border-gold-400 focus:outline-none"
                  />
                  <div className="col-span-2 flex items-center justify-end gap-0.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        setForm((f) => {
                          const next = [...f.variants];
                          [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                          return { ...f, variants: next };
                        })
                      }
                      aria-label="Move size up"
                      className="rounded-sm p-1 text-ivory-200/75 hover:bg-white/10 hover:text-gold-300 disabled:opacity-20 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === form.variants.length - 1}
                      onClick={() =>
                        setForm((f) => {
                          const next = [...f.variants];
                          [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                          return { ...f, variants: next };
                        })
                      }
                      aria-label="Move size down"
                      className="rounded-sm p-1 text-ivory-200/75 hover:bg-white/10 hover:text-gold-300 disabled:opacity-20 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={form.variants.length <= 1}
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          variants: f.variants.filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label="Remove size"
                      className="rounded-sm p-1 text-red-400 hover:bg-red-500/20 disabled:opacity-25 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                Stock Quantity
              </label>
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) =>
                  setForm((f) => ({ ...f, stock: e.target.value }))
                }
                className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                Concentration
              </label>
              <input
                type="text"
                value={form.concentration}
                onChange={(e) =>
                  setForm((f) => ({ ...f, concentration: e.target.value }))
                }
                placeholder="Pure Perfume Oil"
                className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
              />
            </div>
          </div>

          <ImageUploader
            label="Primary Bottle Image *"
            hint="Exact Card Fill: 1200 × 1600 px (3:4)"
            value={form.image_url}
            onChange={(url) => setForm((f) => ({ ...f, image_url: url }))}
            folder="gezgin/products"
          />

          <div>
            <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] tracking-[0.14em] text-gold-300 uppercase">
                Top Notes (comma sep.)
              </label>
              <input
                type="text"
                value={form.top_notes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, top_notes: e.target.value }))
                }
                placeholder="Saffron, Bergamot"
                className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-xs text-ivory-50 focus:border-gold-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] tracking-[0.14em] text-gold-300 uppercase">
                Heart Notes
              </label>
              <input
                type="text"
                value={form.heart_notes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, heart_notes: e.target.value }))
                }
                placeholder="Smoked Oud, Rose"
                className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-xs text-ivory-50 focus:border-gold-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] tracking-[0.14em] text-gold-300 uppercase">
                Base Notes
              </label>
              <input
                type="text"
                value={form.base_notes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, base_notes: e.target.value }))
                }
                placeholder="Amber, Leather, Musk"
                className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-xs text-ivory-50 focus:border-gold-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <label className="inline-flex items-center gap-2 text-xs tracking-[0.12em] uppercase cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) =>
                  setForm((f) => ({ ...f, is_featured: e.target.checked }))
                }
                className="h-4 w-4 accent-gold-400"
              />
              Featured on Home
            </label>

            <label className="inline-flex items-center gap-2 text-xs tracking-[0.12em] uppercase cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  setForm((f) => ({ ...f, is_active: e.target.checked }))
                }
                className="h-4 w-4 accent-gold-400"
              />
              Active / Visible
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-gold-400/15 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-sm border border-gold-400/25 px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-ivory-100 uppercase hover:bg-white/5 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saveMutation.isPending}
              className="inline-flex items-center gap-2 rounded-sm bg-gold-400 px-6 py-2.5 text-xs font-semibold tracking-[0.16em] text-navy-950 uppercase transition hover:bg-gold-300 disabled:opacity-60 cursor-pointer"
            >
              {saveMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              {editing ? "Save Changes" : "Create Fragrance"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Reusable Delete Confirmation Modal */}
      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
        title="Delete Fragrance"
        itemName={deleteTarget?.name}
        isDeleting={deleteMutation.isPending}
      />
    </div>
  );
}
