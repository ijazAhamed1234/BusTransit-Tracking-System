import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth/session";
import { AdminShell } from "@/components/admin/admin-shell";

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();

  if (!session) {
    redirect("/admin/login");
  }

  if (session.role !== "admin") {
    redirect("/customer/dashboard");
  }

  return <AdminShell session={session}>{children}</AdminShell>;
}
