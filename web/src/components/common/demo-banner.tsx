"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { FlaskConical } from "lucide-react";
import { APP_CONFIG } from "@/lib/constants";

export function DemoBanner() {
  const t = useTranslations("common");
  if (!APP_CONFIG.isDemoMode) return null;

  return (
    <div className="bg-ai-background border-b border-ai-accent/25 px-4 py-1.5 text-xs text-ai-accent flex items-center justify-center gap-2 text-center">
      <FlaskConical className="h-3.5 w-3.5 shrink-0" />
      <span className="font-medium">{t("demoMode")}:</span>
      <span className="truncate">{t("demoBanner")}</span>
    </div>
  );
}
