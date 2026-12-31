import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export default function CustomerLoginPage() {
  return (
    <AuthShell>
      <LoginForm portal="customer" />
    </AuthShell>
  );
}
