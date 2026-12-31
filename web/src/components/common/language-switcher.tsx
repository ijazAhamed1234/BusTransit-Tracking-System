"use client";

import React, { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import { COOKIE_KEYS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Locale } from "@/types";

export function LanguageSwitcher() {
  const locale = useLocale() as Locale;
  const t = useTranslations("common");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const switchLocale = (nextLocale: Locale) => {
    if (nextLocale === locale) return;
    document.cookie = `${COOKIE_KEYS.locale}=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;
    startTransition(() => {
      router.refresh();
    });
  };

  return (
    <div
      role="group"
      aria-label={t("language")}
      className="inline-flex items-center rounded-[8px] border border-border bg-card p-0.5"
    >
      <span className="px-1.5 text-muted-foreground hidden sm:inline-flex">
        <Languages className="h-3.5 w-3.5" />
      </span>
      <button
        type="button"
        disabled={isPending}
        onClick={() => switchLocale("en")}
        aria-pressed={locale === "en"}
        className={cn(
          "rounded-[6px] px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
          locale === "en"
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        English
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={() => switchLocale("ta")}
        aria-pressed={locale === "ta"}
        className={cn(
          "rounded-[6px] px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
          locale === "ta"
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        தமிழ்
      </button>
    </div>
  );
}
