"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DeleteConfirmModal } from "@/components/ui/DeleteConfirmModal";
import { ImageUploader } from "@/components/ui/ImageUploader";
import { Modal } from "@/components/ui/Modal";
import { AdminTableSkeleton } from "@/components/ui/Skeletons";
import { useCategories } from "@/hooks/useStoreData";
import { slugify } from "@/lib/utils";
import type { Category } from "@/types";

interface CategoryForm {
  name: string;
  slug: string;
  description: string;
  image_url: string;
  sort_order: string;
  is_active: boolean;
}

const EMPTY_CATEGORY: CategoryForm = {
  name: "",
  slug: "",
  description: "",
  image_url: "",
  sort_order: "0",
  is_active: true,
};

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useCategories(true);
  const categories = data?.categories ?? [];

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryForm>(EMPTY_CATEGORY);

  const saveMutation = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const url = editing ? `/api/categories/${editing.id}` : "/api/categories";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save category");
      return json;
    },
    onSuccess: () => {
      toast.success(editing ? "Category updated" : "Category created");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      setModalOpen(false);
      setEditing(null);
      setForm(EMPTY_CATEGORY);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to delete category");
      return json;
    },
    onSuccess: () => {
      toast.success("Category deleted");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      setDeleteTarget(null);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_CATEGORY);
    setModalOpen(true);
  }

  function openEdit(cat: Category) {
    setEditing(cat);
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || "",
      image_url: cat.image_url || "",
      sort_order: String(cat.sort_order ?? 0),
      is_active: cat.is_active,
    });
    setModalOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    saveMutation.mutate({
      name: form.name.trim(),
      slug: form.slug.trim() || slugify(form.name),
      description: form.description.trim() || null,
      image_url: form.image_url.trim() || null,
      sort_order: Number(form.sort_order) || 0,
      is_active: form.is_active,
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.26em] text-gold-400 uppercase">
            Collections
          </p>
          <h1 className="mt-1 font-display text-2xl tracking-[0.14em] text-ivory-50 uppercase">
            Categories Management
          </h1>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-sm bg-gold-400 px-5 py-2.5 text-xs font-semibold tracking-[0.18em] text-navy-950 uppercase transition hover:bg-gold-300 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Category
        </button>
      </div>

      <div className="overflow-hidden rounded-sm border border-gold-400/20 bg-navy-950/85">
        {isLoading ? (
          <AdminTableSkeleton rows={4} />
        ) : categories.length === 0 ? (
          <div className="p-12 text-center text-sm text-ivory-200/60">
            No categories yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gold-400/15 bg-navy-950 text-[11px] font-semibold tracking-[0.18em] text-gold-300 uppercase">
                <tr>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Slug</th>
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gold-400/10">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5">
                      <p className="font-display font-medium tracking-[0.12em] text-ivory-50">
                        {cat.name}
                      </p>
                      {cat.description && (
                        <p className="mt-0.5 text-xs text-ivory-200/55">
                          {cat.description}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-gold-300/80">
                      {cat.slug}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-ivory-200/80">
                      {cat.sort_order}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-block rounded-sm px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.14em] uppercase ${
                          cat.is_active
                            ? "border border-emerald-400/30 bg-emerald-500/15 text-emerald-300"
                            : "bg-white/10 text-ivory-200/60"
                        }`}
                      >
                        {cat.is_active ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(cat)}
                          className="rounded-sm border border-gold-400/25 p-2 text-gold-300 transition hover:bg-gold-400 hover:text-navy-950 cursor-pointer"
                          aria-label={`Edit ${cat.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cat)}
                          className="rounded-sm border border-red-400/25 p-2 text-red-400 transition hover:bg-red-600 hover:text-white cursor-pointer"
                          aria-label={`Delete ${cat.name}`}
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : "Add New Category"}
        maxWidthClass="max-w-lg"
        theme="dark"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
              Category Name *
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
              placeholder="e.g. Oud & Woody"
              className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                Slug
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
                Sort Order
              </label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) =>
                  setForm((f) => ({ ...f, sort_order: e.target.value }))
                }
                className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs tracking-[0.14em] text-gold-300 uppercase">
              Description
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-sm text-ivory-50 focus:border-gold-400 focus:outline-none"
            />
          </div>

          <ImageUploader
            label="Category Cover (Optional)"
            hint="Recommended: 800 × 1000 px (4:5)"
            value={form.image_url}
            onChange={(url) => setForm((f) => ({ ...f, image_url: url }))}
            folder="gezgin/categories"
          />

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
              {editing ? "Save Changes" : "Create Category"}
            </button>
          </div>
        </form>
      </Modal>

      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
        title="Delete Category"
        itemName={deleteTarget?.name}
        isDeleting={deleteMutation.isPending}
      />
    </div>
  );
}
