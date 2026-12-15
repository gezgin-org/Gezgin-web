import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { fetchStorefrontCategories } from "@/lib/data";
import {
  createServerSupabaseClient,
  getVerifiedAdmin,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";

const categorySchema = z.object({
  name: z.string().min(2, "Category name is required"),
  slug: z.string().optional(),
  description: z.string().nullable().optional(),
  image_url: z.string().nullable().optional(),
  sort_order: z.coerce.number().int().default(0),
  is_active: z.boolean().default(true),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const adminMode = searchParams.get("admin") === "true";

  if (adminMode) {
    const admin = await getVerifiedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const result = await fetchStorefrontCategories({ includeInactive: true });
    return NextResponse.json(result);
  }

  const result = await fetchStorefrontCategories();
  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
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
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid category data" },
        { status: 400 }
      );
    }

    const payload = {
      ...parsed.data,
      slug: parsed.data.slug ? slugify(parsed.data.slug) : slugify(parsed.data.name),
      description: parsed.data.description || null,
      image_url: parsed.data.image_url || null,
    };

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("categories")
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidatePath("/");
    revalidatePath("/collection");
    revalidatePath("/shop");

    return NextResponse.json({ category: data }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create category" },
      { status: 500 }
    );
  }
}
