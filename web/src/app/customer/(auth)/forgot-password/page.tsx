"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Loader2 } from "lucide-react";
import { sendPasswordResetEmail } from "firebase/auth";
import { AuthShell } from "@/components/auth/auth-shell";
import { APP_CONFIG } from "@/lib/constants";
import { getFirebaseClientAuth } from "@/lib/firebase/client";
import { forgotPasswordSchema } from "@/lib/validation/schemas";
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

type ForgotValues = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordCard({ backHref }: { backHref: string }) {
  const t = useTranslations("auth");
  const tVal = useTranslations("validation");
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (values: ForgotValues) => {
    if (!APP_CONFIG.isDemoMode) {
      const auth = getFirebaseClientAuth();
      if (auth) {
        await sendPasswordResetEmail(auth, values.email);
      }
    }
    setSent(true);
  };

  return (
    <Card className="w-full max-w-md shadow-md">
      <CardHeader className="space-y-2 text-center">
        <div className="mx-auto h-11 w-11 rounded-[10px] bg-primary/10 text-primary flex items-center justify-center">
          <KeyRound className="h-6 w-6" />
        </div>
        <CardTitle className="text-xl">{t("forgotPasswordTitle")}</CardTitle>
        <CardDescription>{t("forgotPasswordSubtitle")}</CardDescription>
      </CardHeader>
      <CardContent>
        {sent ? (
          <div className="rounded-[8px] border border-success/40 bg-success/10 p-4 text-sm text-success text-center">
            {t("resetSentNotice")}
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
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
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {t("sendResetLink")}
            </Button>
          </form>
        )}
      </CardContent>
      <CardFooter className="justify-center text-xs">
        <Link href={backHref} className="text-primary hover:underline">
          {t("backToLogin")}
        </Link>
      </CardFooter>
    </Card>
  );
}

export default function CustomerForgotPasswordPage() {
  return (
    <AuthShell>
      <ForgotPasswordCard backHref="/customer/login" />
    </AuthShell>
  );
}
