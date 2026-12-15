"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  ExternalLink,
  FileEdit,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  ShoppingBag,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { GezginLogo } from "@/components/ui/GezginLogo";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/cms", label: "Site CMS", icon: FileEdit },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/messages", label: "Messages", icon: Mail },
];

interface AdminShellProps {
  adminName: string;
  adminEmail: string;
  children: ReactNode;
}

export function AdminShell({
  adminName,
  adminEmail,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [sidebarOpen]);

  async function handleSignOut() {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      toast.success("Signed out of Admin Portal");
      router.push("/admin/login");
      router.refresh();
    } catch {
      toast.error("Failed to sign out");
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy-950 text-ivory-100">
      <div className="flex items-center justify-between border-b border-gold-400/15 px-6 py-5">
        <Link href="/admin" onClick={() => setSidebarOpen(false)}>
          <GezginLogo size="sm" variant="light" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-sm p-1 text-ivory-200/70 hover:text-gold-300 lg:hidden cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-sm px-3.5 py-2.5 text-xs font-semibold tracking-[0.16em] uppercase transition",
                active
                  ? "border-l-2 border-gold-400 bg-gold-400/15 text-gold-300"
                  : "text-ivory-200/70 hover:bg-white/5 hover:text-ivory-50"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-gold-400/15 p-4 space-y-2.5">
        <Link
          href="/"
          target="_blank"
          className="flex w-full items-center justify-center gap-2 rounded-sm border border-gold-400/25 px-3 py-2 text-[11px] font-semibold tracking-[0.16em] text-gold-300 uppercase transition hover:bg-gold-400 hover:text-navy-950"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          View Storefront
        </Link>

        <div className="rounded-sm bg-white/5 px-3 py-2.5">
          <p className="truncate text-xs font-semibold text-ivory-50">
            {adminName}
          </p>
          <p className="truncate text-[11px] text-ivory-200/55">{adminEmail}</p>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center justify-center gap-2 rounded-sm border border-red-400/25 px-3 py-2 text-[11px] font-semibold tracking-[0.16em] text-red-300 uppercase transition hover:bg-red-500/20 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-navy-900 text-ivory-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-gold-400/15 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 border-r border-gold-400/20 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gold-400/15 bg-navy-950/90 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="rounded-sm p-2 text-ivory-100 hover:bg-white/10 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-display text-xs tracking-[0.24em] text-gold-300 uppercase">
              GEZGIN Maison Management
            </span>
          </div>

          <Link
            href="/"
            className="text-xs tracking-[0.16em] text-ivory-200/70 uppercase hover:text-gold-300"
          >
            Live Store →
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
