"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { ThemeSwitcher } from "@/components/common/theme-switcher";
import { LanguageSwitcher } from "@/components/common/language-switcher";
import { useToast } from "@/context/toast-context";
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
  const { toast } = useToast();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("profileTitle")}</h1>
        <p className="text-sm text-muted-foreground">{t("demoDataBadge")}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{tCommon("theme")} & {tCommon("language")}</CardTitle>
          <CardDescription>{t("profileTitle")}</CardDescription>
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
          <Button
            onClick={() =>
              toast({ type: "success", title: t("preferencesSaved") })
            }
          >
            {t("savePreferences")}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
