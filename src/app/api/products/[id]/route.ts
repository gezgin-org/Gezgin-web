import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { deleteCloudinaryImages } from "@/lib/cloudinary";
import {
  createServerSupabaseClient,
  getVerifiedAdmin,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";

const variantSchema = z.object({
  volume: z.string().min(1),
  price: z.coerce.number().min(0),
  compare_at_price: z.coerce.number().min(0).nullable().optional(),
});

const updateProductSchema = z.object({
  name: z.string().min(2).optional(),
  slug: z.string().optional(),
  tagline: z.string().optional(),
  description: z.string().optional(),
  category_id: z.string().nullable().optional(),
  price: z.coerce.number().min(0).optional(),
  compare_at_price: z.coerce.number().min(0).nullable().optional(),
  volume: z.string().optional(),
  variants: z.array(variantSchema).optional(),
  concentration: z.string().optional(),
  image_url: z.string().optional(),
  gallery_urls: z.array(z.string()).optional(),
  top_notes: z.array(z.string()).optional(),
  heart_notes: z.array(z.string()).optional(),
  base_notes: z.array(z.string()).optional(),
  stock: z.coerce.number().int().min(0).optional(),
  is_featured: z.boolean().optional(),
  is_active: z.boolean().optional(),
  sort_order: z.coerce.number().int().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getVerifiedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload" },
        { status: 400 }
      );
    }

    const updates: Record<string, unknown> = { ...parsed.data };
    if (typeof updates.slug === "string" && updates.slug.trim()) {
      updates.slug = slugify(updates.slug);
    }
    if (updates.category_id === "") {
      updates.category_id = null;
    }

    const supabase = await createServerSupabaseClient();

    // Fetch existing image_url so we can clean up Cloudinary if image is replaced
    let oldImageUrl: string | null = null;
    if (typeof updates.image_url === "string") {
      const { data: existing } = await supabase
        .from("products")
        .select("image_url")
        .eq("id", id)
        .maybeSingle();
      if (existing?.image_url && existing.image_url !== updates.image_url) {
        oldImageUrl = existing.image_url;
      }
    }

    const { data, error } = await supabase
      .from("products")
      .update(updates)
      .eq("id", id)
      .select("*, category:categories(*)")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (oldImageUrl) {
      await deleteCloudinaryImages([oldImageUrl]);
    }

    revalidatePath("/");
    revalidatePath("/collection");
    revalidatePath("/shop");
    if (data?.slug) revalidatePath(`/shop/${data.slug}`);

    return NextResponse.json({ product: data });
  } catch {
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getVerifiedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  try {
    const { id } = await context.params;
    const supabase = await createServerSupabaseClient();

    // Fetch image URLs before deleting so we can also remove them from Cloudinary
    const { data: existing } = await supabase
      .from("products")
      .select("image_url, gallery_urls")
      .eq("id", id)
      .maybeSingle();

    const { error } = await supabase.from("products").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (existing) {
      await deleteCloudinaryImages([
        existing.image_url,
        ...(Array.isArray(existing.gallery_urls) ? existing.gallery_urls : []),
      ]);
    }

    revalidatePath("/");
    revalidatePath("/collection");
    revalidatePath("/shop");

    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
