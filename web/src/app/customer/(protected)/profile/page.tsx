"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { User, Mail, ShieldCheck, CheckCircle2, Clock } from "lucide-react";
import { ref, update } from "firebase/database";
import { ThemeSwitcher } from "@/components/common/theme-switcher";
import { LanguageSwitcher } from "@/components/common/language-switcher";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/context/toast-context";
import { getFirebaseClientDatabase } from "@/lib/firebase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function CustomerProfilePage() {
  const t = useTranslations("customer");
  const tCommon = useTranslations("common");
  const tAuth = useTranslations("auth");
  const locale = useLocale();
  const { theme } = useTheme();
  const { firebaseUser, profile, loading, isFirebaseMode } = useAuth();
  const { toast } = useToast();

  const displayName =
    profile?.displayName || firebaseUser?.displayName || "—";
  const email = profile?.email || firebaseUser?.email || "—";
  const uid = profile?.uid || firebaseUser?.uid || "—";
  const emailVerified =
    firebaseUser?.emailVerified ?? profile?.emailVerified ?? false;

  const handleSavePreferences = async () => {
    if (isFirebaseMode && firebaseUser) {
      const db = getFirebaseClientDatabase();
      if (db) {
        await update(ref(db, `users/${firebaseUser.uid}/preferences`), {
          language: locale === "ta" ? "ta" : "en",
          theme: theme === "light" || theme === "dark" ? theme : "system",
        }).catch(() => {});
      }
    }
    toast({ type: "success", title: t("preferencesSaved") });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("profileTitle")}</h1>
        <p className="text-sm text-muted-foreground">
          {isFirebaseMode ? "Firebase Account" : t("demoDataBadge")}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            {loading ? tCommon("loading") : displayName}
          </CardTitle>
          <CardDescription>{tAuth("customerLoginSubtitle")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-center justify-between py-2 border-b border-border">
            <span className="text-muted-foreground flex items-center gap-2">
              <Mail className="h-4 w-4" />
              {tAuth("email")}
            </span>
            <span className="font-medium">{email}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-border">
            <span className="text-muted-foreground flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />
              UID
            </span>
            <span className="font-mono text-xs">{uid}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-muted-foreground">Verification</span>
            {emailVerified ? (
              <Badge variant="success">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verified
              </Badge>
            ) : (
              <Badge variant="warning">
                <Clock className="h-3.5 w-3.5" />
                Pending Verification
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            {tCommon("theme")} & {tCommon("language")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-medium">{tCommon("theme")}</span>
            <ThemeSwitcher />
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-medium">{tCommon("language")}</span>
            <LanguageSwitcher />
          </div>
          <Button onClick={handleSavePreferences}>
            {t("savePreferences")}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
