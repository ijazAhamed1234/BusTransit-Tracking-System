"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, UserPlus } from "lucide-react";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
} from "firebase/auth";
import { ref, serverTimestamp, set } from "firebase/database";
import { AuthShell } from "@/components/auth/auth-shell";
import { APP_CONFIG } from "@/lib/constants";
import {
  getFirebaseClientAuth,
  getFirebaseClientDatabase,
} from "@/lib/firebase/client";
import { registerSchema } from "@/lib/validation/schemas";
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
import type { z } from "zod";

type RegisterValues = z.infer<typeof registerSchema>;

function getFirebaseErrorMessage(err: unknown): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code: string }).code)
      : "";
  switch (code) {
    case "auth/email-already-in-use":
      return "An account with this email already exists.";
    case "auth/weak-password":
      return "Password is too weak. Please use at least 6 characters.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/operation-not-allowed":
      return "Email/Password sign-up is not enabled in Firebase Authentication.";
    default:
      return err instanceof Error
        ? err.message
        : "Unable to create account. Please try again.";
  }
}

export default function CustomerRegisterPage() {
  const t = useTranslations("auth");
  const tVal = useTranslations("validation");
  const router = useRouter();
  const { toast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterValues) => {
    setServerError(null);
    try {
      if (APP_CONFIG.isDemoMode) {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });
        const data = await res.json();
        if (!res.ok) {
          setServerError(data.error || "Registration failed");
          return;
        }
        toast({ type: "success", title: t("registerTitle") });
        router.push("/customer/dashboard");
        router.refresh();
        return;
      }

      const auth = getFirebaseClientAuth();
      if (!auth) {
        setServerError("Firebase Authentication is not configured.");
        return;
      }

      const cleanName = values.displayName.trim();
      const cleanEmail = values.email.trim().toLowerCase();

      const cred = await createUserWithEmailAndPassword(
        auth,
        cleanEmail,
        values.password
      );

      await updateProfile(cred.user, { displayName: cleanName });

      // Send email verification (non-blocking if SMTP/rate-limited)
      await sendEmailVerification(cred.user).catch(() => {});

      // Create customer profile in Realtime Database using Firebase UID
      const db = getFirebaseClientDatabase();
      if (db) {
        await set(ref(db, `users/${cred.user.uid}`), {
          uid: cred.user.uid,
          email: cleanEmail,
          displayName: cleanName,
          phone: values.phone?.trim() || "",
          role: "customer",
          emailVerified: cred.user.emailVerified,
          preferences: {
            language: "en",
            theme: "system",
          },
          createdAt: serverTimestamp(),
          lastLoginAt: serverTimestamp(),
        }).catch((dbErr) => {
          console.warn("RTDB profile write skipped:", dbErr);
        });
      }

      // Force token refresh so displayName is included in the ID token
      const idToken = await cred.user.getIdToken(true);
      const sessionRes = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          portal: "customer",
          idToken,
        }),
      });

      if (!sessionRes.ok) {
        const errData = await sessionRes.json().catch(() => ({}));
        setServerError(errData.error || "Failed to establish user session.");
        return;
      }

      toast({ type: "success", title: t("registerTitle") });
      router.push("/customer/dashboard");
      router.refresh();
    } catch (err) {
      setServerError(getFirebaseErrorMessage(err));
    }
  };

  return (
    <AuthShell>
      <Card className="w-full max-w-md shadow-md">
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto h-11 w-11 rounded-[10px] bg-primary/10 text-primary flex items-center justify-center">
            <UserPlus className="h-6 w-6" />
          </div>
          <CardTitle className="text-xl">{t("registerTitle")}</CardTitle>
          <CardDescription>{t("registerSubtitle")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {serverError && (
              <div
                role="alert"
                className="rounded-[8px] border border-error/40 bg-error/10 px-3 py-2 text-xs text-error"
              >
                {serverError}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="displayName" className="block text-sm font-medium">
                {t("fullName")}
              </label>
              <Input
                id="displayName"
                autoComplete="name"
                {...register("displayName")}
              />
              {errors.displayName && (
                <p className="text-xs text-error">{tVal("required")}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-sm font-medium">
                {t("email")}
              </label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-error">{tVal("invalidEmail")}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="phone" className="block text-sm font-medium">
                {t("phone")}
              </label>
              <Input
                id="phone"
                type="tel"
                autoComplete="tel"
                {...register("phone")}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-sm font-medium">
                {t("password")}
              </label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs text-error">{tVal("minPassword")}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="confirmPassword" className="block text-sm font-medium">
                {t("confirmPassword")}
              </label>
              <Input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                {...register("confirmPassword")}
              />
              {errors.confirmPassword && (
                <p className="text-xs text-error">{tVal("passwordMismatch")}</p>
              )}
            </div>

            <p className="text-xs text-muted-foreground">{t("verifyEmailNotice")}</p>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {t("signUp")}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center text-xs text-muted-foreground">
          {t("hasAccount")}{" "}
          <Link
            href="/customer/login"
            className="text-primary font-medium hover:underline ml-1"
          >
            {t("signIn")}
          </Link>
        </CardFooter>
      </Card>
    </AuthShell>
  );
}
