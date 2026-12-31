import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordCard } from "@/app/customer/(auth)/forgot-password/page";

export default function AdminForgotPasswordPage() {
  return (
    <AuthShell>
      <ForgotPasswordCard backHref="/admin/login" />
    </AuthShell>
  );
}
