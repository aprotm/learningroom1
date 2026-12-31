import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { isAdminOrStaffRole } from "@/lib/notifications";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { CommandPalette } from "@/components/admin/CommandPalette";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();

  if (!session || !isAdminOrStaffRole(session.role)) {
    redirect("/admin/login");
  }

  return (
    <div className="flex min-h-screen bg-[#FAF9F5] text-[#141413]">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          adminEmail={session.email}
          adminName={session.fullName}
        />
        <main className="flex-1 overflow-auto">
          <div className="max-w-[1360px] mx-auto py-6 px-4 sm:px-8">
            {children}
          </div>
        </main>
      </div>
      <CommandPalette />
    </div>
  );
}
