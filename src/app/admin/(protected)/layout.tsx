import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { getVerifiedAdmin } from "@/lib/supabase/server";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const admin = await getVerifiedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <AdminShell adminName={admin.full_name} adminEmail={admin.email}>
      {children}
    </AdminShell>
  );
}
