import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return Boolean(
    url &&
      key &&
      url.startsWith("http") &&
      !url.includes("your-project-id") &&
      !key.includes("your-supabase-publishable-key")
  );
}

export async function createServerSupabaseClient() {
  const cookieStore = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component where setting cookies is not allowed
        }
      },
    },
  });
}

export interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: "admin" | "super_admin";
}

/**
 * Strictly verifies that the current request has a valid Supabase Auth session
 * AND that the user exists in public.admin_users.
 */
export async function getVerifiedAdmin(): Promise<AdminUser | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) return null;

    const { data: adminRecord, error: adminError } = await supabase
      .from("admin_users")
      .select("id, email, full_name, role")
      .eq("id", user.id)
      .maybeSingle();

    if (adminError || !adminRecord) return null;

    return adminRecord as AdminUser;
  } catch {
    return null;
  }
}
