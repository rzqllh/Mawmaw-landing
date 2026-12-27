import { AdminSidebar, AdminCommandPalette } from "@/features/admin-navigation";
import { currentAdmin } from "@/server/modules/auth";
import { redirect } from "next/navigation";
import { AdminLayoutShell } from "@/components/admin/shell/admin-layout-shell";
import { type ReactNode } from "react";


export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await currentAdmin();

  if (!user) {
    redirect("/admin/login");
  }

  return (
    <AdminLayoutShell
      sidebar={<AdminSidebar userEmail={user.email || ""} />}
    >
      {children}
      <AdminCommandPalette />
    </AdminLayoutShell>
  );
}
