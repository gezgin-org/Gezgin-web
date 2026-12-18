import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { fetchSiteContent } from "@/lib/data";
import {
  createServerSupabaseClient,
  getVerifiedAdmin,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

const cmsUpdateSchema = z.object({
  key: z.enum(["hero", "collection", "story", "contact", "charity"]),
  value: z.record(z.string(), z.unknown()),
});

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const isAdmin = searchParams.get("admin") === "true";
  const content = await fetchSiteContent();
  return NextResponse.json(
    { content },
    {
      headers: {
        "Cache-Control": isAdmin
          ? "no-store, no-cache, must-revalidate, max-age=0"
          : "public, s-maxage=15, stale-while-revalidate=60",
      },
    }
  );
}

export async function PUT(request: Request) {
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
    const parsed = cmsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid CMS payload" },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from("site_content").upsert(
      {
        key: parsed.data.key,
        value: parsed.data.value,
      },
      { onConflict: "key" }
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidatePath("/");
    revalidatePath("/collection");
    revalidatePath("/shop");
    revalidatePath("/contact");
    revalidatePath("/charity");

    const updated = await fetchSiteContent();
    return NextResponse.json({ content: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to save CMS content" },
      { status: 500 }
    );
  }
}
