import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth/session";
import { CustomerShell } from "@/components/customer/customer-shell";

export default async function CustomerProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();

  if (!session) {
    redirect("/customer/login");
  }

  if (session.role !== "customer") {
    redirect("/admin/dashboard");
  }

  return <CustomerShell session={session}>{children}</CustomerShell>;
}
