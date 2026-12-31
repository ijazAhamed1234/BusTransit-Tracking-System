"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { useFleet } from "@/context/fleet-context";
import { useToast } from "@/context/toast-context";
import { ThemeSwitcher } from "@/components/common/theme-switcher";
import { LanguageSwitcher } from "@/components/common/language-switcher";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function AdminSettingsPage() {
  const t = useTranslations("admin");
  const tCommon = useTranslations("common");
  const { settings, updateSettings } = useFleet();
  const { toast } = useToast();

  const [gpsInterval, setGpsInterval] = useState(
    String(settings.gpsIntervalSeconds)
  );
  const [offlineThreshold, setOfflineThreshold] = useState(
    String(settings.offlineThresholdSeconds)
  );
  const [maintenanceMode, setMaintenanceMode] = useState(
    settings.maintenanceMode
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      ...settings,
      gpsIntervalSeconds: Math.max(2, Number(gpsInterval) || 5),
      offlineThresholdSeconds: Math.max(10, Number(offlineThreshold) || 30),
      maintenanceMode,
    });
    toast({ type: "success", title: t("settingsSaved") });
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">{t("systemSettings")}</h1>

      <Card>
        <CardHeader>
          <CardTitle>{t("systemSettings")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1">
              <label className="text-sm font-medium">{t("gpsInterval")}</label>
              <Input
                type="number"
                min={2}
                max={60}
                value={gpsInterval}
                onChange={(e) => setGpsInterval(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium">
                {t("offlineThreshold")}
              </label>
              <Input
                type="number"
                min={10}
                max={300}
                value={offlineThreshold}
                onChange={(e) => setOfflineThreshold(e.target.value)}
              />
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={maintenanceMode}
                onChange={(e) => setMaintenanceMode(e.target.checked)}
              />
              {t("maintenanceMode")}
            </label>

            <div className="pt-2 border-t border-border space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{tCommon("theme")}</span>
                <ThemeSwitcher />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  {tCommon("language")}
                </span>
                <LanguageSwitcher />
              </div>
            </div>

            <Button type="submit">{t("saveSettings")}</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
