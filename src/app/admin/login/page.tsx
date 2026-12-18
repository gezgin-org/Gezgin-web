"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AlertCircle, ArrowLeft, Loader2, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { GezginLogo } from "@/components/ui/GezginLogo";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

function AdminLoginForm() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/admin";
  const authError = searchParams.get("error");
  const supabaseReady = isSupabaseConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!supabaseReady) {
      toast.error(
        "Supabase environment variables are missing. Please configure .env.local first."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.user) {
        toast.error(error?.message || "Invalid email or password.");
        setLoading(false);
        return;
      }

      // Verify strict admin membership
      const { data: adminRow, error: adminErr } = await supabase
        .from("admin_users")
        .select("id, full_name")
        .eq("id", data.user.id)
        .maybeSingle();

      if (adminErr || !adminRow) {
        await supabase.auth.signOut();
        toast.error(
          "Access denied. This account does not have GEZGIN admin privileges."
        );
        setLoading(false);
        return;
      }

      toast.success(`Welcome back, ${adminRow.full_name}`);
      window.location.assign(redirectTo);
    } catch {
      toast.error("Unable to sign in. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="luxury-silk-bg flex min-h-screen flex-col items-center justify-center px-4 py-12 text-ivory-50">
      <div className="w-full max-w-md rounded-sm border border-gold-400/25 bg-navy-950/90 p-8 shadow-2xl backdrop-blur-md">
        <div className="flex flex-col items-center text-center">
          <GezginLogo size="md" variant="light" />
          <div className="my-5 h-px w-24 gold-hairline" />
          <h1 className="font-display text-lg tracking-[0.22em] text-gold-300 uppercase">
            GEZGIN Admin Portal
          </h1>
          <p className="mt-1.5 font-serif text-base italic text-ivory-200/70">
            Restricted access for authorized GEZGIN administrators.
          </p>
        </div>

        {!supabaseReady && (
          <div className="mt-6 rounded-sm border border-gold-400/35 bg-gold-400/10 p-4 text-xs leading-relaxed text-gold-300">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold uppercase tracking-[0.12em]">
                  Supabase Setup Required
                </p>
                <p className="mt-1 text-ivory-200/80">
                  Add your Supabase URL &amp; Publishable Key in{" "}
                  <code className="text-gold-300">.env.local</code>, run{" "}
                  <code className="text-gold-300">supabase/schema.sql</code>, and
                  add your user to <code className="text-gold-300">public.admin_users</code>.
                </p>
              </div>
            </div>
          </div>
        )}

        {authError === "unauthorized" && (
          <div className="mt-5 rounded-sm border border-red-400/35 bg-red-500/10 p-3.5 text-xs text-red-300">
            Your account is not listed in <code className="font-semibold">admin_users</code>.
            Please sign in with an authorized admin account.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold tracking-[0.16em] text-gold-300 uppercase">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gold-400/70" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@gezginperfumes.com"
                className="w-full rounded-sm border border-gold-400/20 bg-navy-900 py-3 pr-4 pl-10 text-sm text-ivory-50 placeholder:text-ivory-200/35 focus:border-gold-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold tracking-[0.16em] text-gold-300 uppercase">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gold-400/70" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-sm border border-gold-400/20 bg-navy-900 py-3 pr-4 pl-10 text-sm text-ivory-50 placeholder:text-ivory-200/35 focus:border-gold-400 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-sm bg-gold-400 px-5 py-3.5 text-xs font-semibold tracking-[0.22em] text-navy-950 uppercase transition hover:bg-gold-300 disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying...
              </>
            ) : (
              "Sign In to Admin"
            )}
          </button>
        </form>

        <div className="mt-7 border-t border-gold-400/15 pt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs tracking-[0.16em] text-ivory-200/65 uppercase transition hover:text-gold-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="luxury-silk-bg flex min-h-screen items-center justify-center text-gold-300">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
