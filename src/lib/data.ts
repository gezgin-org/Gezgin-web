import {
  DEFAULT_SITE_CONTENT,
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
} from "@/lib/fallback-data";
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import type { Category, Product, SiteContent } from "@/types";

export async function fetchStorefrontProducts(options?: {
  featuredOnly?: boolean;
  categorySlug?: string;
  includeInactive?: boolean;
}): Promise<{ products: Product[]; isFallback: boolean }> {
  if (!isSupabaseConfigured()) {
    let list = [...FALLBACK_PRODUCTS];
    if (options?.featuredOnly) list = list.filter((p) => p.is_featured);
    if (options?.categorySlug) {
      list = list.filter((p) => p.category?.slug === options.categorySlug);
    }
    return { products: list, isFallback: true };
  }

  try {
    const supabase = await createServerSupabaseClient();
    let query = supabase
      .from("products")
      .select("*, category:categories(*)")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (!options?.includeInactive) {
      query = query.eq("is_active", true);
    }
    if (options?.featuredOnly) {
      query = query.eq("is_featured", true);
    }

    const { data, error } = await query;

    if (error || !data || (data.length === 0 && !options?.includeInactive)) {
      let list = [...FALLBACK_PRODUCTS];
      if (options?.featuredOnly) list = list.filter((p) => p.is_featured);
      if (options?.categorySlug) {
        list = list.filter((p) => p.category?.slug === options.categorySlug);
      }
      return { products: list, isFallback: true };
    }

    let products = data as Product[];
    if (options?.categorySlug) {
      products = products.filter((p) => p.category?.slug === options.categorySlug);
    }

    return { products, isFallback: false };
  } catch {
    let list = [...FALLBACK_PRODUCTS];
    if (options?.featuredOnly) list = list.filter((p) => p.is_featured);
    if (options?.categorySlug) {
      list = list.filter((p) => p.category?.slug === options.categorySlug);
    }
    return { products: list, isFallback: true };
  }
}

export async function fetchProductBySlug(
  slug: string
): Promise<{ product: Product | null; isFallback: boolean }> {
  if (!isSupabaseConfigured()) {
    const found = FALLBACK_PRODUCTS.find((p) => p.slug === slug) || null;
    return { product: found, isFallback: true };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("products")
      .select("*, category:categories(*)")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();

    if (error || !data) {
      const found = FALLBACK_PRODUCTS.find((p) => p.slug === slug) || null;
      return { product: found, isFallback: true };
    }

    return { product: data as Product, isFallback: false };
  } catch {
    const found = FALLBACK_PRODUCTS.find((p) => p.slug === slug) || null;
    return { product: found, isFallback: true };
  }
}

export async function fetchStorefrontCategories(options?: {
  includeInactive?: boolean;
}): Promise<{ categories: Category[]; isFallback: boolean }> {
  if (!isSupabaseConfigured()) {
    return { categories: FALLBACK_CATEGORIES, isFallback: true };
  }

  try {
    const supabase = await createServerSupabaseClient();
    let query = supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });

    if (!options?.includeInactive) {
      query = query.eq("is_active", true);
    }

    const { data, error } = await query;

    if (error || !data || (data.length === 0 && !options?.includeInactive)) {
      return { categories: FALLBACK_CATEGORIES, isFallback: true };
    }

    return { categories: data as Category[], isFallback: false };
  } catch {
    return { categories: FALLBACK_CATEGORIES, isFallback: true };
  }
}

export async function fetchSiteContent(): Promise<SiteContent> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_SITE_CONTENT;
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("site_content")
      .select("key, value");

    if (error || !data || data.length === 0) {
      return DEFAULT_SITE_CONTENT;
    }

    const merged: SiteContent = {
      hero: { ...DEFAULT_SITE_CONTENT.hero },
      collection: { ...DEFAULT_SITE_CONTENT.collection },
      story: { ...DEFAULT_SITE_CONTENT.story },
      contact: { ...DEFAULT_SITE_CONTENT.contact },
      charity: { ...DEFAULT_SITE_CONTENT.charity },
    };

    for (const row of data) {
      if (row.key === "hero" && row.value) {
        merged.hero = { ...merged.hero, ...row.value };
      } else if (row.key === "collection" && row.value) {
        merged.collection = { ...merged.collection, ...row.value };
      } else if (row.key === "story" && row.value) {
        merged.story = { ...merged.story, ...row.value };
      } else if (row.key === "contact" && row.value) {
        merged.contact = { ...merged.contact, ...row.value };
      } else if (row.key === "charity" && row.value) {
        merged.charity = { ...merged.charity, ...row.value };
      }
    }

    return merged;
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}
