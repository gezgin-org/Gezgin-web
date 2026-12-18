import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { fetchStorefrontProducts } from "@/lib/data";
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

const productSchema = z.object({
  name: z.string().min(2, "Product name is required"),
  slug: z.string().optional(),
  tagline: z.string().default(""),
  description: z.string().default(""),
  category_id: z.string().nullable().optional(),
  price: z.coerce.number().min(0, "Price must be 0 or greater"),
  compare_at_price: z.coerce.number().min(0).nullable().optional(),
  volume: z.string().default("50 ML"),
  variants: z.array(variantSchema).default([]),
  concentration: z.string().default("Pure Perfume Oil"),
  image_url: z.string().min(1, "Product image is required"),
  gallery_urls: z.array(z.string()).default([]),
  top_notes: z.array(z.string()).default([]),
  heart_notes: z.array(z.string()).default([]),
  base_notes: z.array(z.string()).default([]),
  stock: z.coerce.number().int().min(0).default(25),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
  sort_order: z.coerce.number().int().default(0),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || undefined;
  const featured = searchParams.get("featured") === "true";
  const adminMode = searchParams.get("admin") === "true";

  if (adminMode) {
    const admin = await getVerifiedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const result = await fetchStorefrontProducts({ includeInactive: true });
    return NextResponse.json(result);
  }

  const result = await fetchStorefrontProducts({
    featuredOnly: featured,
    categorySlug: category,
  });
  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}

export async function POST(request: Request) {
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
    const body = await request.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product data" },
        { status: 400 }
      );
    }

    const payload = {
      ...parsed.data,
      slug: parsed.data.slug ? slugify(parsed.data.slug) : slugify(parsed.data.name),
      category_id: parsed.data.category_id || null,
      compare_at_price:
        parsed.data.compare_at_price && parsed.data.compare_at_price > 0
          ? parsed.data.compare_at_price
          : null,
      gallery_urls:
        parsed.data.gallery_urls.length > 0
          ? parsed.data.gallery_urls
          : [parsed.data.image_url],
    };

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("products")
      .insert(payload)
      .select("*, category:categories(*)")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidatePath("/");
    revalidatePath("/collection");
    revalidatePath("/shop");

    return NextResponse.json({ product: data }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}
