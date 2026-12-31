"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, ShieldCheck, UserCheck } from "lucide-react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { APP_CONFIG, DEMO_ACCOUNTS } from "@/lib/constants";
import { getFirebaseClientAuth } from "@/lib/firebase/client";
import { loginSchema } from "@/lib/validation/schemas";
import { useToast } from "@/context/toast-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { UserRole } from "@/types";
import type { z } from "zod";

type LoginValues = z.infer<typeof loginSchema>;

export function LoginForm({ portal }: { portal: UserRole }) {
  const t = useTranslations("auth");
  const tVal = useTranslations("validation");
  const router = useRouter();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const isAdmin = portal === "admin";
  const demoAccount = isAdmin ? DEMO_ACCOUNTS.admin : DEMO_ACCOUNTS.customer;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const performLogin = async (values: LoginValues) => {
    setServerError(null);
    try {
      let idToken: string | undefined;

      if (!APP_CONFIG.isDemoMode) {
        const auth = getFirebaseClientAuth();
        if (!auth) {
          setServerError("Firebase is not configured.");
          return;
        }
        const credential = await signInWithEmailAndPassword(
          auth,
          values.email,
          values.password
        );
        idToken = await credential.user.getIdToken();
      }

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: values.email,
          password: values.password,
          portal,
          idToken,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setServerError(
          data.error ||
            (isAdmin ? t("unauthorizedAdmin") : t("invalidCredentials"))
        );
        return;
      }

      toast({
        type: "success",
        title: isAdmin ? t("adminLoginTitle") : t("customerLoginTitle"),
      });

      router.push(isAdmin ? "/admin/dashboard" : "/customer/dashboard");
      router.refresh();
    } catch (err) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code: string }).code)
          : "";
      if (code === "auth/too-many-requests") {
        setServerError("Too many failed attempts. Please try again later.");
      } else {
        setServerError(t("invalidCredentials"));
      }
    }
  };

  const handleDemoLogin = async () => {
    setValue("email", demoAccount.email);
    setValue("password", demoAccount.password);
    await performLogin({
      email: demoAccount.email,
      password: demoAccount.password,
    });
  };

  return (
    <Card className="w-full max-w-md shadow-md">
      <CardHeader className="space-y-2 text-center">
        <div className="mx-auto h-11 w-11 rounded-[10px] bg-primary/10 text-primary flex items-center justify-center">
          {isAdmin ? (
            <ShieldCheck className="h-6 w-6" />
          ) : (
            <UserCheck className="h-6 w-6" />
          )}
        </div>
        <CardTitle className="text-xl">
          {isAdmin ? t("adminLoginTitle") : t("customerLoginTitle")}
        </CardTitle>
        <CardDescription>
          {isAdmin ? t("adminLoginSubtitle") : t("customerLoginSubtitle")}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          onSubmit={handleSubmit(performLogin)}
          className="space-y-4"
          noValidate
        >
          {serverError && (
            <div
              role="alert"
              className="rounded-[8px] border border-error/40 bg-error/10 px-3 py-2.5 text-xs text-error"
            >
              {serverError}
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="block text-sm font-medium text-foreground"
            >
              {t("email")}
            </label>
            <Input
              id="email"
              type="email"
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
              placeholder={demoAccount.email}
            />
            {errors.email && (
              <p className="text-xs text-error">{tVal("invalidEmail")}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-foreground"
              >
                {t("password")}
              </label>
              <Link
                href={
                  isAdmin ? "/admin/forgot-password" : "/customer/forgot-password"
                }
                className="text-xs text-primary hover:underline"
              >
                {t("forgotPassword")}
              </Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                aria-invalid={Boolean(errors.password)}
                {...register("password")}
                className="pr-10"
              />
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-error">{tVal("minPassword")}</p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {t("signIn")}
          </Button>
        </form>

        {APP_CONFIG.isDemoMode && (
          <div className="mt-5 pt-4 border-t border-border space-y-2.5">
            <p className="text-xs font-medium text-muted-foreground text-center">
              {t("demoCredentialsLabel")}: {demoAccount.email} /{" "}
              {demoAccount.password}
            </p>
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              disabled={isSubmitting}
              onClick={handleDemoLogin}
            >
              {isAdmin ? t("useDemoAdmin") : t("useDemoCustomer")}
            </Button>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex flex-col gap-2 text-center text-xs text-muted-foreground">
        {isAdmin ? (
          <p>{t("adminSecurityNote")}</p>
        ) : (
          <p>
            {t("noAccount")}{" "}
            <Link
              href="/customer/register"
              className="text-primary font-medium hover:underline"
            >
              {t("signUp")}
            </Link>
          </p>
        )}
      </CardFooter>
    </Card>
  );
}
