import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { AdminNav } from "@/components/admin/admin-nav";

export const dynamic = "force-dynamic";
export const metadata = { title: { default: "Admin Dashboard", template: "%s | Dukan Admin" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Middleware already blocks non-admins; this re-checks against the database.
  if (!(await requireAdmin())) redirect("/?error=forbidden");
  return (
    <div className="mx-auto flex max-w-[1500px] flex-col gap-4 px-2 py-4 sm:px-4 lg:flex-row">
      <AdminNav />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
